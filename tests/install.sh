set -eu
d=$(mktemp -d)
trap 'rm -rf "$d"' EXIT
base=$PWD
mkdir -p "$d"/{root,tmp,etc/config,etc/init.d,www/luci-static/{bootstrap,resources},usr/share/ucode/luci/template/themes/bootstrap}
printf x > "$d/www/luci-static/bootstrap/cascade.css"
for f in usr/share/ucode/luci/template/themes/bootstrap/{header,footer,sysauth}.ut www/luci-static/bootstrap/mobile.css www/luci-static/resources/{menu-bootstrap,cbi,luci}.js etc/config/luci;do printf x >"$d/$f";done
sed "1a cd $d" tests/uci >"$d/uci"
echo /luci-static/bootstrap >"$d/luci.main.mediaurlbase"
printf '#!/bin/sh\nexit 0\n' >"$d/etc/init.d/rpcd"
printf '#!/bin/sh\nexit 0\n' >"$d/jsonfilter"
echo '#!/bin/sh' >"$d/ucode"
echo 'exit 0' >>"$d/ucode"
chmod +x "$d"/{uci,jsonfilter,ucode,etc/init.d/rpcd}
for n in jq curl ip;do if ! command -v "$n" >/dev/null;then cp "$d/jsonfilter" "$d/$n";fi;done
export PATH="$d:$PATH"
run(){
 local x=$(mktemp -d)
 (cd "$x";cp -r "$base"/{web,templates,addons,*.sha} .;sed "s|^root=.*|root=$d|;s/id -u/echo 0/;s/496599c9[a-f0-9]*/$(printf x|sha256sum|cut -d' ' -f1)/" "$base/setup.sh" >s;sh s "$1")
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
run install
echo 094b1 >"$state/owner"
rm "$state/previous"
if [ -n "${BETA1_DIR:-}" ]; then
 cp "$BETA1_DIR/web/overview.js" "$d/www/luci-static/dark-ui/overview.js"
 cp "$BETA1_DIR/templates/header.ut" "$d/usr/share/ucode/luci/template/themes/dark-ui/header.ut"
fi
run check
test "$(cat "$state/owner")" = 094b1
run install
test "$(cat "$state/previous")" = /luci-static/bootstrap
cmp web/overview.js "$d/www/luci-static/dark-ui/overview.js"
cmp templates/header.ut "$d/usr/share/ucode/luci/template/themes/dark-ui/header.ut"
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
