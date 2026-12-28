#!/bin/sh
set -eu
umask 077
fail(){ echo "STOP: $*" >&2;exit 1; }
action=${1:-check}
case "$action" in check|install|full|rollback|remove|enable|recover) ;; *) fail action;;esac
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
guard=$root/tmp/unified-ui-installer.recover
restore=$base
cfg(){ uci -t "$data/stage" "$@"; }
pairs='unified.tunnel:/usr/libexec/rpcd/unified.tunnel unified.agh:/usr/libexec/rpcd/unified.agh acl.json:/usr/share/rpcd/acl.d/unified-dashboard.json menu.json:/usr/share/luci/menu.d/unified-agh.json adguard.js:/www/luci-static/resources/view/unified/adguard.js agh-login:/usr/libexec/unified-agh-login'
proxy=$root/usr/share/ucode/luci/controller/unified_agh.uc
refresh(){ rm -f "$root"/tmp/luci-indexcache*; "$root/etc/init.d/rpcd" restart; }
# The separate recovery guard prevents two recovery operations from deleting a new lock.
# Never reclaim a lock solely because it is old or because an owner file is absent.
if [ "$action" = recover ];then
 mkdir "$guard" || fail 'Recovery already running; verify the process before manual cleanup'
 trap 'rmdir "$guard" 2>/dev/null || :' EXIT
 if [ -e "$lock" ];then
  [ -d "$lock" ] && [ ! -L "$lock" ] && [ -f "$lock/pid" ] && [ ! -L "$lock/pid" ] || fail 'Lock has no trustworthy PID. Verify no installer is running; see recovery guide.'
  pid=$(cat "$lock/pid")
  case "$pid" in ''|*[!0-9]*|0|1) fail 'Invalid lock owner';;esac
  if kill -0 "$pid" 2>/dev/null;then fail 'Installer process is still alive';fi
  rm "$lock/pid"
  rmdir "$lock" || fail 'Unexpected lock contents'
 fi
 # Acquire the regular lock while still holding the guard.
 mkdir "$lock" || fail busy
 printf '%s\n' "$$" > "$lock/pid"
 rmdir "$guard"
else
 [ ! -e "$guard" ] || fail 'Recovery running'
 mkdir "$lock" || fail 'busy (use recover only when the installer has stopped)'
 printf '%s\n' "$$" > "$lock/pid"
 if [ -e "$guard" ];then rm "$lock/pid";rmdir "$lock";fail 'Recovery running';fi
fi
finish(){
 rc=$?
 trap - EXIT
 set +e
 if [ "$rc" != 0 ] && { [ -f "$b/pending" ] || [ -f "$b/full.pending" ] || [ -f "$b/remove.pending" ]; };then
  echo 'Incomplete transaction recorded. Run recover before attempting another install.' >&2
 fi
 rm -f "$lock/pid"
 rmdir "$lock"
 exit "$rc"
}
trap finish EXIT
trap 'exit 1' INT TERM HUP
mkdir stage
for path in "$b" "$t" "$w" "$b/owner" "$b/previous" "$b/pending" "$b/full.pending" "$b/remove.pending" "$b/full";do
 [ ! -L "$path" ] || fail symlink
done
[ -z "$(uci changes luci)" ] || fail 'Save or revert pending LuCI changes first'
cur=$(uci get luci.main.mediaurlbase)
entry=$(uci -q get "$key" || :)
valid_theme(){ case "$1" in "$base"|"$base-dark"|"$base-light") return 0;; *) return 1;;esac; }
read_previous(){ [ -f "$b/previous" ] || fail 'Missing saved theme';restore=$(cat "$b/previous");valid_theme "$restore" || fail 'Invalid saved theme'; }
atomic_text(){ tmp=$(mktemp "$1.XXXXXX");printf '%s\n' "$2" >"$tmp";mv -f "$tmp" "$1"; }
same(){ [ -f "$1" ] && [ -f "$2" ] && [ "$(sha256sum <"$1")" = "$(sha256sum <"$2")" ]; }
verify(){ (cd "$1" && sha256sum -c "$data/$2.sha" >/dev/null); }
verify web web;verify templates templates;verify addons extras;verify compat compat
old_file(){
 dir=$1; name=$2; target=$3
 [ -f "$target" ] && [ ! -L "$target" ] || return 1
 got=$(sha256sum <"$target");got=${got%% *}
 for n in 1 2;do
  awk -v file="$name" -v hash="$got" '$1==hash && $2==file {found=1} END{exit !found}' "$data/compat/beta$n-$dir.txt" && return 0
 done
 return 1
}
known_file(){
 dir=$1;name=$2;target=$3
 [ ! -L "$target" ] && { same "$data/$dir/$name" "$target" || old_file "$dir" "$name" "$target"; }
}
delete_known(){
 dir=$1;name=$2;target=$3
 [ ! -e "$target" ] && [ ! -L "$target" ] && return 0
 known_file "$dir" "$name" "$target" || fail "Unexpected file: $target"
 rm "$target"
}
clean_staged(){
 # Fixed names are reserved by this installer. Do not follow symlinks.
 [ ! -L "$1.unified-new" ] || fail "Unexpected staging symlink: $1"
 rm -f "$1.unified-new"
}
replace_asset(){
 src=$1;dst=$2;mode=$3
 [ ! -L "$dst" ] && [ ! -L "$dst.unified-new" ] || fail symlink
 if same "$src" "$dst";then return;fi
 cp "$src" "$dst.unified-new";chmod "$mode" "$dst.unified-new"
 same "$src" "$dst.unified-new" || fail 'Staged asset verification failed'
 mv -f "$dst.unified-new" "$dst"
}
restore_theme(){
 [ -s "$root/www/luci-static/bootstrap/cascade.css" ] || fail bootstrap
 if [ "$(uci get luci.main.mediaurlbase)" = "$m" ];then
  cfg set "luci.main.mediaurlbase=$restore";cfg commit luci
  [ "$(uci get luci.main.mediaurlbase)" = "$restore" ] || fail 'Theme restore failed'
 fi
}
if [ "$action" = recover ];then
 cleanup_theme=0
 if [ -f "$b/pending" ] || [ -f "$b/remove.pending" ];then
  marker=$b/pending;[ ! -f "$b/remove.pending" ] || marker=$b/remove.pending
  restore=$(cat "$marker");valid_theme "$restore" || fail 'Invalid recovery theme'
  restore_theme
  if [ "$(uci -q get "$key" || :)" = "$m" ];then cfg delete "$key";cfg commit luci;fi
  for f in web/*;do delete_known web "${f##*/}" "$w/${f##*/}";clean_staged "$w/${f##*/}";done
  for f in templates/*;do delete_known templates "${f##*/}" "$t/${f##*/}";clean_staged "$t/${f##*/}";done
  for dir in "$w" "$t";do [ ! -d "$dir" ] || rmdir "$dir" || fail "Unknown files in $dir";done
  cleanup_theme=1
 elif [ -f "$b/owner" ];then
  case "$(cat "$b/owner")" in 094b1) restore=$base;;094b2|094b3) read_previous;;*) fail ownership;;esac
  restore_theme
 elif [ -e "$w" ] || [ -e "$t" ] || [ "$entry" = "$m" ];then
  fail 'Untracked old installation: use SSH recovery guide; no files removed.'
 fi
 if [ -f "$b/full.pending" ] || { [ "$cleanup_theme" = 1 ] && [ -f "$b/full" ]; };then
  for pair in $pairs;do dst=$root${pair#*:};delete_known addons "${pair%%:*}" "$dst";clean_staged "$dst";done
  if [ -e "$proxy" ] || [ -L "$proxy" ];then old_file addons unified_agh.uc "$proxy" || fail "Changed $proxy";rm "$proxy";fi
  refresh
  rm -f "$b/full" "$b/full.pending"
 fi
 if [ "$cleanup_theme" = 1 ];then rm -f "$b/owner" "$b/previous" "$b/pending" "$b/remove.pending";fi
 echo "Recovery finished. Current theme: $(uci get luci.main.mediaurlbase). Run check before installing."
 exit
fi
[ ! -e "$b/pending" ] && [ ! -e "$b/full.pending" ] && [ ! -e "$b/remove.pending" ] || fail 'Incomplete transaction. Run recover.'
own=0;full=0;legacy=0
if [ -f "$b/owner" ];then
 [ "$entry" = "$m" ] || fail ownership
 case "$(cat "$b/owner")" in
  094b1) legacy=1;echo 'Beta 1 detected. Check the rollback target before upgrading.';;
  094b2) legacy=1;read_previous;;
  094b3) read_previous;;
  *) fail ownership;;
 esac
 own=1
 if [ -f "$b/full" ];then full=1;fi
else
 [ ! -e "$w" ] && [ ! -e "$t" ] && [ -z "$entry" ] || fail 'Existing installation detected. Use its own installer.'
fi
if [ "$action" = rollback ];then
 [ "$own" = 1 ] || fail ownership
 restore_theme
 echo "Current theme: $(uci get luci.main.mediaurlbase)"
 echo 'Theme disabled. Optional integration files retained.';exit
fi
verify_existing(){
 for f in "$data/$1"/*;do
  name=${f##*/};dst=$2/$name
  if [ "$legacy" = 1 ];then known_file "$1" "$name" "$dst" || fail "Changed $dst"
  else [ ! -L "$dst" ] && same "$f" "$dst" || fail "Changed $dst";fi
 done
}
if [ "$own" = 1 ];then
 if [ "$full" = 0 ] && { [ -e "$proxy" ] || [ -L "$proxy" ]; };then fail "Untracked legacy proxy: $proxy";fi
 verify_existing web "$w";verify_existing templates "$t"
 if [ "$full" = 1 ];then
  for pair in $pairs;do dst=$root${pair#*:};src=${pair%%:*}
   if [ "$legacy" = 1 ];then known_file addons "$src" "$dst" || fail "Changed $dst"
   else [ ! -L "$dst" ] && same "addons/$src" "$dst" || fail "Changed $dst";fi
  done
  if [ -e "$proxy" ] || [ -L "$proxy" ];then
   [ "$legacy" = 1 ] && old_file addons unified_agh.uc "$proxy" || fail "Unexpected legacy proxy: $proxy"
  fi
 fi
fi
if [ "$action" = remove ];then
 [ "$own" = 1 ] || fail ownership
 atomic_text "$b/remove.pending" "$restore"
 restore_theme
 cfg delete "$key";cfg commit luci
 for f in web/*;do rm "$w/${f##*/}";clean_staged "$w/${f##*/}";done
 for f in templates/*;do rm "$t/${f##*/}";clean_staged "$t/${f##*/}";done
 rmdir "$w" "$t" 2>/dev/null || :
 if [ "$full" = 1 ];then
  for pair in $pairs;do dst=$root${pair#*:};rm "$dst";clean_staged "$dst";done
  [ ! -e "$proxy" ] || rm "$proxy"
  refresh;rm "$b/full"
 fi
 rm -f "$b/owner" "$b/previous" "$b/remove.pending"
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
if [ "$own" = 0 ] || [ "$action" = full ] || [ "$legacy" = 1 ];then [ "$free" -ge 2048 ] || fail space;fi
missing=''
for bin in curl jq ip jsonfilter;do command -v "$bin" >/dev/null || missing="$missing $bin";done
[ -x "$root/etc/init.d/rpcd" ] || missing="$missing rpcd"
if [ -n "$missing" ];then echo "Optional modules need:$missing";else echo 'Optional dependencies present';fi
if [ "$action" = check ];then echo 'Theme checks passed';exit;fi
if [ "$action" = enable ];then [ "$own" = 1 ] || fail 'Install first';fi
if [ "$action" = full ] && [ "$full" = 0 ];then
 [ -z "$missing" ] || fail "Missing:$missing"
 [ ! -e "$proxy" ] && [ ! -L "$proxy" ] || fail "Existing $proxy"
 for pair in $pairs;do dst=$root${pair#*:};[ ! -e "$dst" ] && [ ! -L "$dst" ] && [ ! -e "$dst.unified-new" ] && [ ! -L "$dst.unified-new" ] || fail "Existing $dst";done
fi
mkdir -p "$b"
if [ "$own" = 0 ];then
 backup=$(mktemp "$b/luci.XXXXXX")
 cp "$root/etc/config/luci" "$backup"
 echo "Backup: $backup"
 atomic_text "$b/pending" "$restore"
 mkdir "$w" "$t";chmod 755 "$w" "$t"
fi
if [ "$own" = 0 ] || [ "$legacy" = 1 ];then
 for f in web/*;do replace_asset "$f" "$w/${f##*/}" 644;done
 for f in templates/*;do replace_asset "$f" "$t/${f##*/}" 644;done
 verify "$w" web;verify "$t" templates
fi
if [ "$legacy" = 1 ] && [ "$full" = 1 ];then
 for pair in $pairs;do src=addons/${pair%%:*};dst=$root${pair#*:}
  case "$dst" in *.json|*.js) mode=644;;*) mode=755;;esac
  replace_asset "$src" "$dst" "$mode"
 done
 # Never place an upstream dashboard on the LuCI's root-authenticated origin.
 [ ! -e "$proxy" ] || rm "$proxy"
 refresh
fi
if [ "$cur" != "$m" ] || [ "$legacy" = 1 ];then atomic_text "$b/previous" "$restore";fi
if [ "$action" = full ] && [ "$full" = 0 ];then
 atomic_text "$b/full.pending" 1
 for pair in $pairs;do
  src=addons/${pair%%:*};dst=$root${pair#*:}
  if [ ! -d "${dst%/*}" ];then (umask 022;mkdir -p "${dst%/*}");fi
  case "$dst" in *.json|*.js) mode=644;;*) mode=755;;esac
  replace_asset "$src" "$dst" "$mode"
 done
 touch "$b/full";refresh
 rm "$b/full.pending"
fi
if [ "$cur" != "$m" ];then cfg set "$key=$m";cfg set "luci.main.mediaurlbase=$m";cfg commit luci;fi
[ "$(uci get luci.main.mediaurlbase)" = "$m" ] && [ "$(uci -q get "$key")" = "$m" ] || fail 'Theme activation failed'
atomic_text "$b/owner" 094b3
rm -f "$b/pending"
echo 'Unified UI 0.9.4-beta.3 enabled'
