#!/bin/sh
set -eu
cd "$(dirname "$0")"
case "${1:-}" in check|install|full|rollback|remove|enable|recover) ;;*) echo 'Usage: sh ui.sh check|install|full|rollback|remove|enable|recover IPv4';exit 2;;esac
case "${2:-}" in ''|*[!0-9.]*) exit 2;;esac
printf '%s\n' "$2" | awk -F. 'NF!=4{exit 1}{for(i=1;i<=4;i++)if($i !~ /^[0-9]+$/ || length($i)>3 || $i+0>255 || (length($i)>1 && $i ~ /^0/))exit 1}' || { echo "STOP: invalid IPv4";exit 2; }
command -v ssh >/dev/null || { echo "STOP: OpenSSH client required";exit 4; }
ssh -T "root@$2" "set -eu; umask 077; d=\$(mktemp -d /tmp/unified.XXXXXX); trap 'cd /; rm -rf -- \$d' EXIT; cd \$d; cat > ui.tgz; echo '@HASH@  ui.tgz' | sha256sum -c -; tar -xzf ui.tgz; sh setup.sh $1" <UI.tgz
