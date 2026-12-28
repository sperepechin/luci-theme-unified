from pathlib import Path as P
import base64, hashlib, zipfile, re

d = P('dist')
version = P('VERSION').read_text().strip()
assert re.fullmatch(r'\d+\.\d+\.\d+(?:-beta\.\d+)?', version)
assert f"Unified UI {version} enabled" in P('setup.sh').read_text()
digest = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
z = d / f'Unified-UI-{version}.zip'

with zipfile.ZipFile(z, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as a:
    def write(name, data, executable=False):
        info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
        info.create_system = 3
        info.external_attr = (0o100755 if executable else 0o100644) << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        a.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    for f in ('UI.cmd', 'ui.sh'):
        src = P('UI.cmd.in' if f == 'UI.cmd' else f).read_text().replace('@HASH@', digest(d/'UI.tgz')).replace('@LOGIN@', base64.b64encode(P('login-tty.sh').read_bytes()).decode())
        write(f, (src.replace('\n', '\r\n') if f == 'UI.cmd' else src).encode(), f == 'ui.sh')
    write('UI.tgz', (d/'UI.tgz').read_bytes())
    for f in 'VERSION README.md README.ru.md README.txt LICENSE NOTICE OFL.txt SECURITY.md RECOVERY.md login-tty.sh docs/banner.png docs/profiles.csv docs/light.png docs/dark.png'.split():
        write(f, P(f).read_bytes(), f == 'login-tty.sh')
with zipfile.ZipFile(z) as a:
    assert a.testzip() is None
(d/'SHA256SUMS').write_text(digest(z) + '  ' + z.name + '\n')
