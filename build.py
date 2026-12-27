from pathlib import Path as P
import base64,hashlib,zipfile
d=P('dist')
digest=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
z=d/'Unified-UI-0.9.4-beta.1.zip'
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED) as a:
 for f in ['UI.cmd','ui.sh']:
  src=P('UI.cmd.in' if f=='UI.cmd' else f).read_text().replace('@HASH@',digest(d/'UI.tgz')).replace('@LOGIN@',base64.b64encode(P('login-tty.sh').read_bytes()).decode())
  a.writestr(f,src.replace('\n','\r\n') if f=='UI.cmd' else src)
 a.write(d/'UI.tgz','UI.tgz')
 for f in 'README.md README.ru.md README.txt LICENSE NOTICE OFL.txt login-tty.sh docs/banner.png docs/profiles.csv docs/light.png docs/dark.png'.split():a.write(f)
with zipfile.ZipFile(z) as a:assert a.testzip() is None
(d/'SHA256SUMS').write_text(digest(z)+'  '+z.name+'\n')
