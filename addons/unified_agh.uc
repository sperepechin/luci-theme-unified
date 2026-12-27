// Fixed destination. LuCI dispatch handles authentication before every request.
const fs = require('fs');

function reject(code, message) {
 http.status(code, 'AdGuard Home');
 http.header('Content-Type','text/plain; charset=utf-8');
 http.write(message);
}

function forward(dir, path, verb, base, secure) {
 let args = ['/usr/bin/curl','-q','-s','--noproxy','*','--globoff','--proto','=http',
  '--connect-timeout','2','--max-time','20','--max-filesize','8388608',
  '-D',dir+'/head','-o',dir+'/data','-X',verb,'-H','Expect:'];
 let headers = 'Accept: */*\n';
 for (let name in ['agh_session','session']) {
  let v = http.getcookie('u83_'+name);
  if (v && match(v,/^[a-zA-Z0-9._~+=\/-]+$/) && length(v)<1024) {
   headers += 'Cookie: '+name+'='+v+'\n';
   break;
  }
 }
 if (verb != 'GET') {
  let ct = http.getenv('CONTENT_TYPE') || 'application/json';
  if (!match(ct,/^(application\/json|text\/plain|application\/octet-stream)(;[ a-zA-Z0-9=_-]+)?$/i))
   return reject(415,'Unsupported request format');
  headers += 'Content-Type: '+ct+'\n';
  let len = +(http.getenv('CONTENT_LENGTH') || '0');
  if (len>102400) return reject(413,'Request exceeds 100 KiB');
  let body = len ? http.content() : '';
  if (length(body)!=len || fs.writefile(dir+'/body',body)!=len) return reject(400,'Invalid body');
  push(args,'--data-binary','@'+dir+'/body');
 }
 if (!fs.writefile(dir+'/headers',headers)) return reject(503,'No temporary storage');
 let query = http.getenv('QUERY_STRING') || '';
 if (length(query)>8192 || match(query,/[\r\n]/)) return reject(400,'Invalid query');
 push(args,'-H','@'+dir+'/headers','--url','http://127.0.0.1:3000/'+path+(query?'?'+query:''));
 if (system(args)!=0) return reject(502,'AdGuard Home is unavailable on 127.0.0.1:3000');
 let lines=split(fs.readfile(dir+'/head') || '', '\n'), code=+split(lines[0],' ')[1];
 if (!(code>=200 && code<600)) return reject(502,'Invalid reply');
 let location='', mime='application/octet-stream';
 for (let line in lines) {
  let n=index(line,':');
  if(n<1) continue;
  let key=lc(substr(line,0,n)), value=trim(substr(line,n+1));
  if (match(value,/[\r\n]/)) continue;
  if (key=='content-type') mime=value;
  if (key=='location') location=value;
  if (key=='set-cookie') {
   let parts=match(value,/^(agh_session|session)=([A-Za-z0-9._~+=\/-]*)(;|$)/);
   if(parts) http.header('Set-Cookie','u83_'+parts[1]+'='+parts[2]+'; Path='+base+'; HttpOnly; SameSite=Strict'+(secure?'; Secure':'')+(!parts[2]||match(value,/max-age=(0|-[0-9]+)(;|$)/i)?'; Max-Age=0':''));
  }
 }
 if (code>=300 && code<400) {
  let dest=replace(location,/^(http:\/\/127\.0\.0\.1:3000)?(\.\/|\/)?/,'');
  if (!match(dest,/^(index\.html|login\.html|install\.html)?([?#][a-zA-Z0-9_.=&%\/-]*)?$/)) return reject(502,'Unexpected redirect');
  http.status(code,'Redirect');http.header('Location',base+(dest||'index.html'));http.close();return;
 }
 http.status(code,code<400?'OK':'AdGuard Home');
 http.header('Content-Type',mime);
 let file=fs.open(dir+'/data','r');
 if(file){
  let chunk;
  while ((chunk=file.read(32768))!=null && length(chunk)) http.write(chunk);
  file.close();
 }
 http.close();
}

return {
 serve: function(...pieces) {
  http.header('Cache-Control','private, no-store');
  http.header('X-Frame-Options','DENY');
  http.header('X-Content-Type-Options','nosniff');
  http.header('Referrer-Policy','same-origin');
  http.header('Content-Security-Policy',"frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; worker-src blob:");
  if (!ctx.authsession || ctx.authuser!='root') return reject(403,'LuCI root session required');
  let verb=http.getenv('REQUEST_METHOD'),secure=http.getenv('HTTPS')=='on';
  let origin=(secure?'https://':'http://')+http.getenv('HTTP_HOST');
  let from=http.getenv('HTTP_ORIGIN'),ref=http.getenv('HTTP_REFERER');
  if ((from && from!=origin) || (verb!='GET' && !from && (!ref || index(ref,origin+'/')!=0))) return reject(403,'Origin rejected');
  if (!match(verb,/^(GET|POST|PUT|PATCH|DELETE)$/)) return reject(405,'Method unavailable');
  let base=dispatcher.build_url('admin','unified_agh')+'/';
  for(let part in pieces) if(!match(part,/^[A-Za-z0-9_@.-]+$/) || part=='.' || part=='..') return reject(400,'Invalid path');
  let path=join('/',pieces);
  if(!path && substr(http.getenv('PATH_INFO'),-1)!='/') return http.redirect(base+'index.html');
  if(path=='index.html') path='';
  if (verb!='GET' && index(path,'control/')!=0) return reject(403,'API path required');
  let dir=fs.mkdtemp('/tmp/agh-ui.XXXXXX');
  if (!dir) return reject(503,'No temporary storage');
  try { forward(dir,path,verb,base,secure); }
  catch(e) { if (!http.eoh) reject(502,'Proxy request failed'); }
  for(let file in ['headers','body','head','data']) fs.unlink(dir+'/'+file);
  fs.rmdir(dir);
 }
};
