#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
for f in web/*.js;do node --check "$f";done
for f in setup.sh ui.sh login-tty.sh addons/agh-login addons/unified.*;do sh -n "$f";done
for d in web templates addons;do n=$d;[ "$n" != addons ] || n=extras;(cd "$d";LC_ALL=C sha256sum *) >"$n.sha";done
node tests/ports.js
bash tests/install.sh
mkdir -p dist
tar --sort=name --mtime=@0 --owner=0 --group=0 -czf dist/UI.tgz web templates addons setup.sh web.sha templates.sha extras.sha
python3 build.py
