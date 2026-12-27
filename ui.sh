#!/bin/sh
set -eu
cd "$(dirname "$0")"
case "${1:-}" in check|install|full|rollback|remove|enable) ;;*) echo 'Usage: sh ui.sh check|install|full|rollback|remove|enable IPv4';exit 2;;esac
case "${2:-}" in ''|*[!0-9.]*) exit 2;;esac
ssh -T "root@$2" "set -eu; umask 077; d=\$(mktemp -d /tmp/unified.XXXXXX); trap 'cd /; rm -rf -- \$d' EXIT; cd \$d; cat > ui.tgz; echo '@HASH@  ui.tgz' | sha256sum -c -; tar -xzf ui.tgz; sh setup.sh $1" <UI.tgz
