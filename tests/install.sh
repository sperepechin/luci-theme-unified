set -eu
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
base=$PWD
mkdir -p "$d"/{root,tmp,etc/config,etc/init.d,www/luci-static/{bootstrap,resources},usr/share/ucode/luci/template/themes/bootstrap}
printf x > "$d/www/luci-static/bootstrap/cascade.css"
for f in usr/share/ucode/luci/template/themes/bootstrap/{header,footer,sysauth}.ut www/luci-static/bootstrap/mobile.css www/luci-static/resources/{menu-bootstrap,cbi,luci}.js etc/config/luci;do printf x >"$d/$f";done
sed "1a cd $d" tests/uci >"$d/uci"
echo /luci-static/bootstrap >"$d/luci.main.mediaurlbase"
printf '#!/bin/sh\n[ "${FAKE_RPCD_FAIL:-0}" = 0 ]\n' >"$d/etc/init.d/rpcd"
printf '#!/bin/sh\nexit 0\n' >"$d/jsonfilter"
echo '#!/bin/sh' >"$d/ucode"
echo 'exit 0' >>"$d/ucode"
chmod +x "$d"/{uci,jsonfilter,ucode,etc/init.d/rpcd}
for n in jq curl ip;do if ! command -v "$n" >/dev/null;then cp "$d/jsonfilter" "$d/$n";fi;done
export PATH="$d:$PATH"
run(){
 local x=$(mktemp -d)
 (cd "$x";cp -r "$base"/{web,templates,addons,compat,*.sha} .;sed "s|^root=.*|root=$d|;s/id -u/echo 0/;s/496599c9[a-f0-9]*/$(printf x|sha256sum|cut -d' ' -f1)/" "$base/setup.sh" >s;sh s "$1")
 local status=$?
 rm -rf "$x";return "$status"
}
for arch in x86/64 ath79/generic mediatek/filogic;do
 printf 'DISTRIB_RELEASE=25.12.6\nDISTRIB_TARGET=%s\n' "$arch" >"$d/etc/openwrt_release"
 theme="$d/luci.main.mediaurlbase"
 state="$d/root/unified-portable"
 echo /luci-static/custom >"$theme"
 for act in check install full;do
  if run "$act" >"$d/log" 2>&1;then exit 3;fi
  grep -Fq 'Unsupported theme' "$d/log"
  test "$(cat "$theme")" = /luci-static/custom
 done
 for variant in bootstrap-dark bootstrap-light bootstrap; do
  initial=/luci-static/$variant
  echo "$initial" >"$theme"
  run check
  test "$(cat "$theme")" = "$initial"
  test ! -f "$state/owner"
  run install
  test "$(cat "$theme")" = /luci-static/dark-ui
  run install
  test "$(cat "$state/previous")" = "$initial"
  run rollback
  test "$(cat "$theme")" = "$initial"
  run enable
  test ! -f "$d/usr/libexec/rpcd/unified.tunnel"
  run full;run check
  run remove
  test "$(cat "$theme")" = "$initial"
  test ! -e "$state/previous"
 done
done
# Require old version fixture paths for real migration tests in CI.
for old in 1 2;do
 case "$old" in 1) fixture=${BETA1_DIR:-};;2) fixture=${BETA2_DIR:-};;esac
 [ -n "$fixture" ] || { echo "SKIP: Beta $old fixture not supplied";continue; }
 for variant in bootstrap-dark bootstrap-light bootstrap;do
  echo "/luci-static/$variant" >"$theme"
  run full
  # Restore exact legacy asset bytes, including the proxy removed in Beta 3.
  cp "$fixture"/web/* "$d/www/luci-static/dark-ui/"
  cp "$fixture"/templates/* "$d/usr/share/ucode/luci/template/themes/dark-ui/"
  cp "$fixture"/addons/adguard.js "$d/www/luci-static/resources/view/unified/adguard.js"
  cp "$fixture"/addons/menu.json "$d/usr/share/luci/menu.d/unified-agh.json"
  mkdir -p "$d/usr/share/ucode/luci/controller"
  cp "$fixture"/addons/unified_agh.uc "$d/usr/share/ucode/luci/controller/unified_agh.uc"
  echo "094b$old" >"$state/owner"
  if [ "$old" = 1 ];then rm "$state/previous"; expected=/luci-static/bootstrap;else expected=/luci-static/$variant;fi
  run check
  run install
  test "$(cat "$state/owner")" = 094b3
  test "$(cat "$state/previous")" = "$expected"
  cmp web/overview.js "$d/www/luci-static/dark-ui/overview.js"
  cmp addons/menu.json "$d/usr/share/luci/menu.d/unified-agh.json"
  test ! -e "$d/usr/share/ucode/luci/controller/unified_agh.uc"
  test -f "$d/usr/libexec/rpcd/unified.agh"
  run rollback
  test "$(cat "$theme")" = "$expected"
  run remove
 done
done
# Fault injection: a UCI commit failure must retain the recovery marker.
echo /luci-static/bootstrap >"$theme"
export FAKE_UCI_COMMIT_FAIL=1
if run install;then exit 6;fi
unset FAKE_UCI_COMMIT_FAIL
test -f "$state/pending"
test "$(cat "$theme")" = /luci-static/bootstrap
run recover
test ! -e "$d/www/luci-static/dark-ui"
# An rpcd restart failure during full mode must not lose state.
export FAKE_RPCD_FAIL=1
if run full;then exit 7;fi
unset FAKE_RPCD_FAIL
test -f "$state/pending"
test -f "$state/full.pending"
run recover
test ! -e "$d/usr/libexec/rpcd/unified.agh"
test ! -e "$d/www/luci-static/dark-ui"
# Live owner and stale owner: no actual process gets killed.
run install
mkdir "$d/tmp/unified-ui-installer.lock"
echo "$$" >"$d/tmp/unified-ui-installer.lock/pid"
if run recover;then exit 4;fi
test "$(cat "$theme")" = /luci-static/dark-ui
rm "$d/tmp/unified-ui-installer.lock/pid"
if run recover;then exit 8;fi
echo 2147483647 >"$d/tmp/unified-ui-installer.lock/pid"
run recover
test "$(cat "$theme")" = /luci-static/bootstrap
run enable
# An interrupted initial installation after activation: recovery cleans only known assets.
echo /luci-static/bootstrap >"$state/pending"
rm "$state/owner"
if run install;then exit 5;fi
run recover
test ! -e "$d/www/luci-static/dark-ui"
test "$(cat "$theme")" = /luci-static/bootstrap
run full
# Simulated interrupted remove after UCI restore and some deletions.
echo /luci-static/bootstrap >"$state/remove.pending"
echo /luci-static/bootstrap >"$theme"
rm "$d/luci.themes.DarkUI"
rm "$d/www/luci-static/dark-ui/overview.js"
run recover
test ! -e "$d/www/luci-static/dark-ui"
test ! -e "$d/usr/libexec/rpcd/unified.agh"
test ! -e "$state/remove.pending"
run install
run rollback
echo /luci-static/bootstrap-dark >"$theme"
run enable
test "$(cat "$state/previous")" = /luci-static/bootstrap-dark
echo /bogus >"$state/previous"
if run rollback;then exit 4;fi
test "$(cat "$theme")" = /luci-static/dark-ui
echo /luci-static/bootstrap-dark >"$state/previous"
echo /luci-static/custom >"$theme"
run rollback;run remove
test "$(cat "$theme")" = /luci-static/custom
echo /luci-static/bootstrap-light >"$theme"
echo bad >>"$d/www/luci-static/bootstrap/cascade.css"
if run install;then exit 2;fi
test "$(cat "$theme")" = /luci-static/bootstrap-light
test ! -e "$d/www/luci-static/dark-ui"
echo PASS
