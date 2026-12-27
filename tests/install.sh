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
 for variant in bootstrap-dark bootstrap-light custom; do
  echo "/luci-static/$variant" >"$d/luci.main.mediaurlbase"
  if output=$(run check 2>&1); then exit 3; fi
  grep -Fq 'Select Bootstrap first' <<<"$output"
  test "$(cat "$d/luci.main.mediaurlbase")" = "/luci-static/$variant"
 done
 echo /luci-static/bootstrap >"$d/luci.main.mediaurlbase"
 run check;run install;run install;run rollback;run enable
 test ! -f "$d/usr/libexec/rpcd/unified.tunnel"
 run full;run check
 run remove
 test "$(cat "$d/luci.main.mediaurlbase")" = /luci-static/bootstrap
done
echo bad >>"$d/www/luci-static/bootstrap/cascade.css"
if run install;then exit 2;fi
test ! -e "$d/www/luci-static/dark-ui"
echo PASS
