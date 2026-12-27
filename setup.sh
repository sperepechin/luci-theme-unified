#!/bin/sh
set -eu
umask 077
fail(){ echo "STOP: $*" >&2;exit 1; }
action=${1:-check}
case "$action" in check|install|full|rollback|remove|enable) ;; *) fail action;;esac
[ "$(id -u)" = 0 ] || fail root
root=''
data=$PWD
b=$root/root/unified-portable
w=$root/www/luci-static/dark-ui
t=$root/usr/share/ucode/luci/template/themes/dark-ui
m=/luci-static/dark-ui
base=/luci-static/bootstrap
key=luci.themes.DarkUI
lock=$root/tmp/unified-ui-installer.lock
mkdir "$lock" || fail busy
dirty=0;added=0
restore=$base
cfg(){ uci -t "$data/stage" "$@"; }
pairs='unified.tunnel:/usr/libexec/rpcd/unified.tunnel unified.agh:/usr/libexec/rpcd/unified.agh acl.json:/usr/share/rpcd/acl.d/unified-dashboard.json menu.json:/usr/share/luci/menu.d/unified-agh.json adguard.js:/www/luci-static/resources/view/unified/adguard.js agh-login:/usr/libexec/unified-agh-login unified_agh.uc:/usr/share/ucode/luci/controller/unified_agh.uc'
refresh(){ rm -f "$root"/tmp/luci-indexcache*; "$root/etc/init.d/rpcd" restart; }
finish(){
 rc=$?
 trap - EXIT
 set +e
 if [ "$rc" != 0 ];then
  if [ "$dirty" = 1 ];then
   if [ "$(uci -q get luci.main.mediaurlbase)" = "$m" ];then
    cfg set "luci.main.mediaurlbase=$restore";cfg delete "$key";cfg commit luci
   fi
   if [ "$(uci -q get luci.main.mediaurlbase)" = "$restore" ];then
    rm -rf "$w" "$t";rm -f "$b/owner" "$b/previous"
   fi
  fi
  if [ "$added" = 1 ];then
   for pair in $pairs;do rm -f "$root${pair#*:}";done
   rm -f "$b/full";refresh
  fi
 fi
 rmdir "$lock";exit "$rc"
}
trap finish EXIT
trap 'exit 1' INT TERM HUP
mkdir stage
[ ! -L "$b" ] && [ ! -L "$t" ] && [ ! -L "$w" ] || fail symlink
[ -z "$(uci changes luci)" ] || fail 'Save or revert pending LuCI changes first'
cur=$(uci get luci.main.mediaurlbase)
entry=$(uci -q get "$key" || :)
own=0;full=0;legacy=0
if [ -f "$b/owner" ];then
 [ "$entry" = "$m" ] || fail ownership
 case "$(cat "$b/owner")" in
  094b1) legacy=1;echo 'Beta 1 detected. Check the rollback target before upgrading.';;
  094b2)
   [ ! -L "$b/previous" ] && [ -f "$b/previous" ] || fail 'Missing saved theme'
   restore=$(cat "$b/previous")
   case "$restore" in "$base"|"$base-dark"|"$base-light") :;; *) fail 'Invalid saved theme';;esac;;
  *) fail ownership;;
 esac
 own=1
 if [ -f "$b/full" ];then full=1;fi
else
 [ ! -e "$w" ] && [ ! -e "$t" ] && [ -z "$entry" ] || fail 'Existing installation detected. Use its own installer.'
fi
if [ "$action" = rollback ];then
 [ "$own" = 1 ] && [ -s "$root/www/luci-static/bootstrap/cascade.css" ] || fail ownership
 if [ "$cur" = "$m" ];then cfg set "luci.main.mediaurlbase=$restore";cfg commit luci;fi
 echo "Current theme: $(uci get luci.main.mediaurlbase)"
 echo 'Theme disabled. Optional integration files retained.';exit
fi
same(){ [ -f "$1" ] && [ -f "$2" ] && [ "$(sha256sum <"$1")" = "$(sha256sum <"$2")" ]; }
verify(){ (cd "$1" && sha256sum -c "$data/$2.sha" >/dev/null); }
verify web web;verify templates templates;verify addons extras
if [ "$own" = 1 ];then
 # A partially completed upgrade can be resumed. Only known release hashes pass.
 verify_installed(){
  dir=$1; manifest=$2; file=$3; old=$4
  if verify "$dir" "$manifest" 2>/dev/null;then return 0;fi
  [ "$legacy" = 1 ] || return 1
  awk -v file="$file" -v hash="$old" '$2==file {print hash "  " file;next} {print}' "$data/$manifest.sha" >"$data/old.sha"
  verify "$dir" old
 }
 verify_installed "$w" web overview.js 561fe49b1e90024be88179089b0133129e889c33932e6a1e52f57fa0f0028d16 || fail 'Theme files changed'
 verify_installed "$t" templates header.ut aeadb4d95c65ae9d561838bbc221c420c57f080ff416683af873bf8575d7296f || fail 'Theme templates changed'
 for f in web/* templates/*;do case "$f" in web/*) dest=$w;; *) dest=$t;;esac;[ ! -L "$dest/${f##*/}" ] || fail symlink;done
 if [ "$full" = 1 ];then
  for pair in $pairs;do dst=$root${pair#*:};[ ! -L "$dst" ] && same "addons/${pair%%:*}" "$dst" || fail "Changed $dst";done
 fi
fi
if [ "$action" = remove ];then
 [ "$own" = 1 ] || fail ownership
 if [ "$cur" = "$m" ];then [ -s "$root/www/luci-static/bootstrap/cascade.css" ] || fail bootstrap;cfg set "luci.main.mediaurlbase=$restore";fi
 cfg delete "$key";cfg commit luci
 for f in web/*;do rm "$w/${f##*/}";done
 for f in templates/*;do rm "$t/${f##*/}";done
 rmdir "$w" "$t" 2>/dev/null || :
 if [ "$full" = 1 ];then for pair in $pairs;do rm "$root${pair#*:}";done;rm "$b/full";fi
 rm -f "$b/owner" "$b/previous"
 if [ "$full" = 1 ];then refresh;fi
 echo "Removed. Backup kept in $b";exit
fi
. "$root/etc/openwrt_release"
echo "OpenWrt $DISTRIB_RELEASE / $DISTRIB_TARGET / current theme $cur"
case "$DISTRIB_RELEASE" in 25.12.*) ;; *) fail 'requires OpenWrt 25.12.x';;esac
case "$cur" in
 "$base"|"$base-dark"|"$base-light") restore=$cur;;
 "$m") [ "$own" = 1 ] || fail unmanaged;;
 *) fail 'Unsupported theme. Select Bootstrap, Bootstrap Dark or Bootstrap Light in LuCI first.';;
esac
echo "Rollback target: $restore"
for path in usr/share/ucode/luci/template/themes/bootstrap/header.ut usr/share/ucode/luci/template/themes/bootstrap/footer.ut usr/share/ucode/luci/template/themes/bootstrap/sysauth.ut www/luci-static/bootstrap/mobile.css www/luci-static/resources/menu-bootstrap.js www/luci-static/resources/cbi.js www/luci-static/resources/luci.js;do [ -s "$root/$path" ] || fail "$path";done
css=$(sha256sum "$root/www/luci-static/bootstrap/cascade.css")
echo "Bootstrap CSS ${css%% *}"
case "${css%% *}" in 82c2eeeaa8eea26a1bdfd62a0ac131d2554200b62c7647fc30a076223021c61d|496599c9c56d3f2fd4f5701398bd2190a7d61576df1f0a17c7adccd20a20768c) ;; *) fail 'Untested Bootstrap CSS. No installation.';;esac
free=$(df -k "$root/www" | awk 'END{print $(NF-2)}')
echo "Free KiB: $free | Installed: $own | Integrations: $full"
if [ "$own" = 0 ] || [ "$action" = full ];then [ "$free" -ge 2048 ] || fail space;fi
missing=''
for bin in curl jq ip jsonfilter ucode;do command -v "$bin" >/dev/null || missing="$missing $bin";done
[ -x "$root/etc/init.d/rpcd" ] || missing="$missing rpcd"
if [ -n "$missing" ];then echo "Optional modules need:$missing";else echo 'Optional dependencies present';fi
if [ "$action" = check ];then echo 'Theme checks passed';exit;fi
if [ "$action" = enable ];then [ "$own" = 1 ] || fail 'Install first';fi
if [ "$action" = full ] && [ "$full" = 0 ];then
 [ -z "$missing" ] || fail "Missing:$missing"
 ucode -e 'let m=loadfile("addons/unified_agh.uc")();assert(type(m.serve)=="function");' || fail controller
 for pair in $pairs;do dst=$root${pair#*:};[ ! -e "$dst" ] && [ ! -L "$dst" ] || fail "Existing $dst";done
fi
mkdir -p "$b"
if [ "$own" = 0 ];then
 backup=$(mktemp "$b/luci.XXXXXX")
 cp "$root/etc/config/luci" "$backup"
 echo "Backup: $backup"
 dirty=1
 mkdir "$w" "$t";cp web/* "$w/";cp templates/* "$t/"
 chmod 755 "$w" "$t";chmod 644 "$w"/* "$t"/*
 verify "$w" web;verify "$t" templates
fi
if [ "$legacy" = 1 ];then
 replace_asset(){
  if same "$1" "$2";then return;fi
  staged=$(mktemp "$2.XXXXXX")
  if ! (cp "$1" "$staged" && chmod 644 "$staged" && same "$1" "$staged" && mv -f "$staged" "$2");then
   rm -f "$staged";fail 'Asset upgrade failed. Retry install.'
  fi
 }
 replace_asset web/overview.js "$w/overview.js"
 replace_asset templates/header.ut "$t/header.ut"
 verify "$w" web;verify "$t" templates
fi
# Keep the original variant on reinstall. Capture a new choice after rollback.
if [ "$cur" != "$m" ] || [ "$(cat "$b/owner")" = 094b1 ];then
 tmp=$(mktemp "$b/previous.XXXXXX")
 printf '%s\n' "$restore" >"$tmp"
 mv -f "$tmp" "$b/previous"
 tmp=$(mktemp "$b/owner.XXXXXX")
 echo 094b2 >"$tmp"
 mv -f "$tmp" "$b/owner"
fi
if [ "$action" = full ] && [ "$full" = 0 ];then
 added=1
 for pair in $pairs;do
  src=addons/${pair%%:*};dst=$root${pair#*:}
  if [ ! -d "${dst%/*}" ];then (umask 022;mkdir -p "${dst%/*}");fi
  cp "$src" "$dst"
  case "$dst" in *.json|*.js|*.uc) chmod 644 "$dst";;*) chmod 755 "$dst";;esac
  same "$src" "$dst"
 done
 touch "$b/full";refresh
fi
if [ "$cur" != "$m" ];then cfg set "$key=$m";cfg set "luci.main.mediaurlbase=$m";cfg commit luci;fi
dirty=0;added=0
echo 'Unified UI 0.9.4-beta.2 enabled'
