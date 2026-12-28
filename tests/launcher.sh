#!/bin/bash
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
python3 - "$tmp" <<'PY'
from pathlib import Path
import sys, zipfile
version=Path('VERSION').read_text().strip()
with zipfile.ZipFile(f'dist/Unified-UI-{version}.zip') as z:
    z.extractall(sys.argv[1])
PY
mkdir "$tmp/mock"
cat > "$tmp/mock/ssh" <<'EOF'
#!/bin/sh
set -eu
[ "$1" = -T ] && [ "$2" = root@192.0.2.1 ]
case "$3" in *'sh setup.sh check') ;; *) exit 20;;esac
cat > "$CAPTURE"
echo 'SIMULATED transport OK'
EOF
chmod +x "$tmp/mock/ssh"
export PATH="$tmp/mock:$PATH" CAPTURE="$tmp/captured.tgz"
sh "$tmp/ui.sh" check 192.0.2.1
cmp "$CAPTURE" dist/UI.tgz
rm "$CAPTURE"
if sh "$tmp/ui.sh" check 999.0.0.1;then exit 2;fi
[ ! -e "$CAPTURE" ]
if sh "$tmp/ui.sh" bogus 192.0.2.1;then exit 3;fi
[ ! -e "$CAPTURE" ]
# Verify the actual packaged SSH command's embedded hash and archive manifests.
python3 - "$tmp" <<'PY'
import hashlib, pathlib, re, sys, tarfile
p=pathlib.Path(sys.argv[1])
digest=hashlib.sha256((p/'UI.tgz').read_bytes()).hexdigest()
for name in ('ui.sh','UI.cmd'):
    assert digest in (p/name).read_text(), name
with tarfile.open(p/'UI.tgz') as t:
    for folder,manifest in [('web','web.sha'),('templates','templates.sha'),('addons','extras.sha'),('compat','compat.sha')]:
        for line in t.extractfile(manifest).read().decode().splitlines():
            h,n=line.split('  ',1)
            assert hashlib.sha256(t.extractfile(f'{folder}/{n}').read()).hexdigest()==h,n
    assert 'addons/unified_agh.uc' not in t.getnames()
print('Packaged launchers and manifests PASS (SSH transport mocked)')
PY
