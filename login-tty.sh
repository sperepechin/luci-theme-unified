#!/bin/sh
set -eu
exec 3</dev/tty
umask 077
file=/etc/unified-agh.netrc
[ -t 3 ] && [ ! -L "$file" ] || exit 1
tmp=$(mktemp /etc/.unified-agh.XXXXXX)
trap 'rm -f "$tmp" "$tmp.json"' EXIT
trap 'exit 1' INT TERM HUP
printf 'Local AdGuard Home login: ';read -r user <&3
printf 'Password: ';IFS= read -rs pass <&3;echo
case "$user:$pass" in *[[:space:]]*|:*|*:|*'"'*|*'\'*) echo 'Unsupported character or empty value';exit 1;;esac
printf 'machine 127.0.0.1 login %s password %s\n' "$user" "$pass" >"$tmp"
unset pass
code=$(curl -q --noproxy '*' -sS --max-time 5 --netrc-file "$tmp" -o "$tmp.json" -w '%{http_code}' http://127.0.0.1:3000/control/status) || { echo "Transport error. Check netstat -lntp | grep AdGuardHome";exit 1; }
echo "AdGuard status HTTP $code"
case "$code" in 200) ;;401|403) echo "Access denied. Check AdGuard account.";exit 1;;429) echo "Too many attempts. Wait before retrying.";exit 1;;*) echo "Unexpected API reply. Previous file unchanged.";exit 1;;esac
jq -e 'has("running")' "$tmp.json" >/dev/null || { echo "Invalid API response or missing jq";exit 1; }
chmod 600 "$tmp"
mv "$tmp" "$file"
echo 'Local API verified.'
