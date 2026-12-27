/* Podkop 0.7.24 with authenticated read-only local telemetry fallback.
 * Native sockets are preferred when available. */
(()=>{
'use strict';
const Lc=window.L;
if(Lc?.env?.dispatchpath?.join('/')!=='admin/services/podkop')return;
const ru=document.documentElement.lang.startsWith('ru'),t=(en,r)=>ru?r:en;
const E=(tag,cls,...kids)=>{const n=document.createElement(tag);if(cls)n.className=cls;for(const k of kids.flat())if(k!=null)n.append(k instanceof Node?k:document.createTextNode(String(k)));return n;};
const icon=(name,size=18)=>window.DarkUI?.icon(name,size)||E('span','', '');
const button=(txt,fn,cls='du-link')=>{const b=E('button',cls,txt);b.type='button';b.onclick=fn;return b;};
const muted=txt=>E('span','wg-muted',txt);
const text=(n,s)=>{s=String(s??'—');if(n.textContent!==s)n.textContent=s;};
const clean=value=>{const s=String(value??'').trim();return !s||s.includes('://')||/^[a-z0-9+.-]+:[^ ]+@/i.test(s)?'—':s.slice(0,100);};
const fmt=(n,rate=false)=>{if(!Number.isFinite(n)||n<0)return '—';const v=rate?n*8:n,k=rate?1000:1024,u=rate?(ru?['бит/с','кбит/с','Мбит/с','Гбит/с']:['bit/s','kbit/s','Mbit/s','Gbit/s']):['B','KiB','MiB','GiB','TiB'];const i=v?Math.min(u.length-1,Math.floor(Math.log(Math.max(1,v))/Math.log(k))):0;return (v/k**i).toLocaleString(ru?'ru':'en',{maximumFractionDigits:1})+' '+u[i];};
const usable=w=>w&&!w.loading&&!w.failed;
const flag=x=>x===true||x===1||x==='1'?true:x===false||x===0||x==='0'?false:null;
const view=document.querySelector('#view');if(!view)return;
let started=false;
const observer=new MutationObserver(init);observer.observe(view,{childList:true,subtree:true});init();
async function init(){
 const root=document.querySelector('#dashboard-status'),map=document.getElementById('cbi-podkop');
 if(started||!root||!map)return;started=true;observer.disconnect();
 try{
  const [main,uci]=await Promise.all([Lc.require('view.podkop.main'),Lc.require('uci')]);
  if(main.PODKOP_LUCI_APP_VERSION!=='0.7.24'||!main.store?.get||!main.store?.subscribe||!main.socket?.sockets||!main.PodkopShellMethods?.checkLogs)return;
  await uci.load('podkop');if(!root.isConnected)return;
  const settings=uci.sections('podkop','settings')[0]||{},configured=uci.sections('podkop','section');
  const nativeWidgets=root.querySelector('.pdk_dashboard-page__widgets-section'),nativeNodes=root.querySelector('#dashboard-sections-grid');
  const tabs=map.querySelector(':scope > ul.cbi-tabmenu');
  if(!nativeWidgets||!nativeNodes||!tabs)return;
  const active=()=>tabs.querySelector('li.cbi-tab')?.dataset.tab==='dashboard';
  const heading=map.querySelector(':scope > h2');
  const goNative=()=>{nativeDetails.open=true;nativeDetails.scrollIntoView({block:'start',behavior:'smooth'});};
  const sourceNames=[settings.source_network_interfaces].flat().filter(x=>typeof x==='string'&&x).join(', ')||'—';
  const wrap=E('div','du-pod du-pod-grid');
  const card=(cls,title,action)=>{const n=E('section','du-box '+cls,E('div','pd-head',E('h3','',title),action));wrap.append(n);return n;};
  const selector=E('select','pd-section');selector.setAttribute('aria-label',t('Routing section','Секция маршрутизации'));
  const diagram=card('pd-route',t('Traffic route','Маршрут трафика'),selector);
  const links=E('div','pd-diagram'),nodes=E('div','pd-endpoints');
  const station=(ico,title,sub,cls)=>E('div','pd-station '+cls,E('div','pd-station-icon',icon(ico,25)),E('b','',title),muted(sub));
  const engine=station('pod','sing-box','—','core'),engineSub=engine.querySelector('.wg-muted');
  links.append(station('devices','LAN',sourceNames,'source'),E('span','pd-wire'),engine,E('span','pd-split'),nodes);
  const legend=E('div','pd-legend',E('span','pd-key',E('i','pd-dot'),t('Recent RX','Есть приём'),E('i','pd-dot'),t('Other','Остальные')),button(t('Choose / test node','Выбор и тест узла'),goNative));
  // Compare only repeated samples of the same connection through the selected exit.
  let counters=new Map(),routeSample='',lastRx=0,stamp=0;
  function observe(list,now){
   const next=new Map();
   if(!routeSample||paused||!Array.isArray(list))return;
   const tags=JSON.parse(routeSample).slice(1).filter(Boolean);
   for(const c of list.slice(0,120)){
    if(!c?.id||!Number.isFinite(c.download)||!Array.isArray(c.chains)||!c.chains.some(x=>tags.includes(x)))continue;
    if(now-stamp<9000&&c.download>counters.get(c.id))lastRx=now;
    next.set(c.id,c.download);
   }
   counters=next;stamp=now;
  }
  const routeStatus=E('span','pd-state');
  legend.prepend(routeStatus);
  diagram.append(links,legend);
  const wiring=E('canvas','pd-wiring');wiring.setAttribute('aria-hidden','true');links.prepend(wiring);
  function paintRoute(){
   const w=links.clientWidth,h=links.clientHeight,d=Math.min(devicePixelRatio||1,2);
   if(w<80||!nodes.childElementCount)return;
   wiring.width=Math.round(w*d);wiring.height=Math.round(h*d);
   const ctx=wiring.getContext('2d');ctx.scale(d,d);
   const pad=links.getBoundingClientRect(),styles=getComputedStyle(document.documentElement);
   const coords=n=>{const r=n.getBoundingClientRect();return [r.left-pad.left,r.top-pad.top+r.height/2,r.right-pad.left];};
   const a=coords(links.querySelector('.source .pd-station-icon')),b=coords(engine.querySelector('.pd-station-icon'));
   links.querySelectorAll('.pd-pulse').forEach(n=>n.remove());
   const trace=(x1,y1,x2,y2,on)=>{
    const dx=(x2-x1)*.52;ctx.strokeStyle=styles.getPropertyValue(on?'--wg-accent':'--wg-dim').trim();ctx.globalAlpha=on?.86:.5;
    ctx.lineWidth=on?1.8:1.2;ctx.setLineDash(on?[]:[4,5]);ctx.beginPath();ctx.moveTo(x1,y1);ctx.bezierCurveTo(x1+dx,y1,x2-dx,y2,x2,y2);ctx.stroke();
    if(on&&x2>x1){
     const dot=E('i','pd-pulse');dot.setAttribute('aria-hidden','true');
     dot.style.offsetPath=`path("M ${x1} ${y1} C ${x1+dx} ${y1} ${x2-dx} ${y2} ${x2} ${y2}")`;
     links.append(dot);
    }
   };
   trace(a[2],a[1],b[0],b[1],links.classList.contains('pd-running'));
   const r=nodes.getBoundingClientRect();
   for(const node of nodes.children){const c=coords(node);if(c[1]>=r.top-pad.top && c[1]<=r.bottom-pad.top)trace(b[2],b[1],c[0],c[1],node.classList.contains('active'));}
  }
  const routeObserver=new ResizeObserver(paintRoute);routeObserver.observe(links);nodes.addEventListener('scroll',paintRoute,{passive:true});
  window.addEventListener('dark-ui-mode',paintRoute);
  const stateTag=E('span','pd-state','—'),health=card('pd-health',t('Service status','Состояние'),stateTag);
  function serviceRow(label,ico){const name=E('span','',label),value=E('b','pd-service-state','—');health.append(E('div','pd-line',E('span','pd-row-label',icon(ico),name),value));return {name,value};}
  const pod=serviceRow('Podkop','pod'),sing=serviceRow('sing-box','rack');
  const stream=E('div','wg-muted pd-stream');health.append(stream);
  const probeBox=E('div','pd-probe'),interval=E('select','pd-range'),report=E('div','wg-muted');
  const pref='du.probe.interval.v1',intervals=[0,30,60,120,300];
  for(const n of intervals){const opt=E('option','',n?n<60?n+t(' s',' с'):n/60+t(' min',' мин'):t('Off','Выкл.'));opt.value=n;interval.append(opt);}
  try{const n=Number(localStorage.getItem(pref));if(intervals.includes(n))interval.value=n;}catch{}
  const testBtn=button(t('Test now','Проверить'),()=>{runProbe(true);});
  probeBox.append(E('label','',t('Check exit','Проверка узла'),interval),testBtn,report);
  health.append(probeBox);
  let gen=0,busy=false,nextProbe=0,lastProbe=null,probeRPC,until=0;
  function resetProbe(){gen++;nextProbe=0;lastProbe=null;}
  interval.onchange=()=>{try{localStorage.setItem(pref,interval.value)}catch{}resetProbe();refresh();};
  function canProbe(){return !!routeSample&&active()&&!paused&&!document.hidden&&root.isConnected;}
  async function runProbe(manual){
   const now=Date.now(),seconds=+interval.value;
   if(!canProbe()||busy||now<until||!manual&&(!seconds||now<nextProbe))return;
   const epoch=gen,[,code,name]=JSON.parse(routeSample);
   busy=true;until=now+5000;testBtn.disabled=true;text(report,t('Checking…','Проверяю…'));
   try{
    if(!probeRPC)probeRPC=(await Lc.require('rpc')).declare({object:'unified.tunnel',method:'probe',params:['code','label'],reject:true});
    if(epoch!==gen||!canProbe())return;
    const v=await probeRPC(typeof code==='string'?code:'',typeof name==='string'?name:'');
    if(epoch===gen&&canProbe())lastProbe={at:Date.now(),ok:v?.available===true&&Number.isFinite(v.delay),delay:v?.delay,error:v?.error};
   }catch{if(epoch===gen&&canProbe())lastProbe={at:Date.now(),error:'rpc'};}
   finally{busy=false;if(epoch===gen)nextProbe=Date.now()+seconds*1000;refresh();}
  }
  const range=E('select','pd-range');range.setAttribute('aria-label',t('Traffic time range','Интервал трафика'));
  for(const n of [60,180,300]){const o=E('option','',n/60+' '+t('min','мин'));o.value=n;range.append(o);}range.value=300;window.DUTimeline?.options(range);
  const pause=button(t('Pause','Пауза'),()=>{paused=!paused;pause.textContent=paused?t('Resume','Продолжить'):t('Pause','Пауза');pause.setAttribute('aria-pressed',String(paused));refresh();draw();},'cbi-button pd-pause');
  const chartCard=card('pd-chart',t('Tunnel traffic','Трафик туннелей'),E('div','pd-controls',range,pause));
  const rx=E('strong','','—'),tx=E('strong','','—');
  const measure=(ico,title,v,cls)=>E('div','pd-measure '+cls,icon(ico),E('span','',title),v);
  chartCard.append(E('div','pd-speeds',measure('down',t('Receive','Приём'),rx,'pd-rx'),measure('up',t('Transmit','Отдача'),tx,'pd-tx')));
  const canvas=E('canvas','pd-canvas');canvas.tabIndex=0;canvas.setAttribute('aria-label',t('Tunnel traffic chart','График трафика туннелей'));
  const chartStatus=E('div','wg-muted pd-chart-status','—');chartCard.append(canvas,chartStatus);
  const stats=card('pd-stats',t('sing-box statistics','Статистика sing-box'));
  const dl=E('strong','','—'),ul=E('strong','','—');
  const total=(title,v,ico,cls)=>E('div','pd-total '+cls,E('span','pd-row-label',icon(ico),title),v);
  const since=muted('');stats.append(E('div','pd-totals',total(t('Received','Принято'),dl,'down','pd-rx'),total(t('Sent','Передано'),ul,'up','pd-tx')),since);
  const metric=(title,ico)=>{const v=E('b','','—');stats.append(E('div','pd-line',E('span','pd-row-label',icon(ico),title),v));return v;};
  const connections=metric(t('Connections','Соединения'),'net'),memory=metric(t('Memory','Память'),'ram'),delay=metric(t('Last node test','Последний тест узла'),'activity');
  const search=E('input','du-search');search.type='search';search.placeholder=t('Client or destination','Клиент или домен');search.setAttribute('aria-label',search.placeholder);
  const tableCard=card('pd-connections',t('Active tunnel connections','Активные соединения sing-box'),search);
  const list=E('div','pd-table-wrap'),count=E('span','wg-muted');tableCard.append(list,count);
  const table=E('table','pd-table',E('thead','',E('tr','',...[t('Client','Клиент'),t('Destination','Назначение'),t('Protocol','Протокол'),t('Rule','Правило'),t('Chain','Выход')].map(n=>E('th','',n))))),tbody=E('tbody','');table.append(tbody);list.append(table);
  const empty=E('div','pd-empty',t('Waiting for live connections','Ожидание данных соединений'));list.append(empty);
  let latestRate=null,sourceCount=0,rows=null,paused=false,history=[],lastSample=0,connTime=0,trafficTime=0,lastStore=main.store.get(),hover=null,sectionKey='',routeKey='';
  let frame=0,painted=-1,previousEnd=0;
  function draw(){
   if(frame)return;
   frame=requestAnimationFrame(()=>{frame=0;if(root.isConnected&&active()&&!document.hidden)paintChart();});
  }
  function paintChart(){
   const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),d=Math.min(devicePixelRatio||1,2);
   if(w<10||h<10)return;
   if(canvas.width!==Math.round(w*d))canvas.width=Math.round(w*d);
   if(canvas.height!==Math.round(h*d))canvas.height=Math.round(h*d);
   const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);const theme=getComputedStyle(document.documentElement);
   const dim=theme.getPropertyValue('--wg-dim').trim(),edge=theme.getPropertyValue('--wg-edge').trim(),colors=['--du-rx','--du-tx'].map(k=>theme.getPropertyValue(k).trim());
   const long=Number(range.value)>300&&window.DUTimeline,aggregated=long&&DUTimeline.enabled;
   const now=Date.now();
   const end=paused&&previousEnd?previousEnd:(history.length&&now-trafficTime<9000?history.at(-1).time:now);
   previousEnd=end;painted=trafficTime;
   const values=aggregated?DUTimeline.series('podkop',end/1000,+range.value).map(p=>({time:p.time*1000,rx:p.v[0],tx:p.v[1]})):history;
   const span=Number(range.value)*1000,start=end-span,data=values.filter(p=>p.time>=start&&p.time<=end);
   const max=Math.max(125,...data.map(p=>Math.max(p.rx,p.tx))),scale=10**Math.floor(Math.log10(max)),ceil=Math.ceil(max/scale)*scale;
   const left=55,right=w-12,top=21,bottom=h-24,xx=p=>left+(right-left)*(p.time-start)/span;
   c.font='11px system-ui';c.fillStyle=dim;c.strokeStyle=edge;c.lineWidth=1;
   const unit=ceil>=125000000?1e9:ceil>=125000?1e6:1e3;
   c.fillText(unit===1e9?t('Gbit/s','Гбит/с'):unit===1e6?t('Mbit/s','Мбит/с'):t('kbit/s','кбит/с'),0,10);
   c.setLineDash([3,5]);
   for(let i=0;i<5;i++){const y=top+(bottom-top)*i/4;c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke();c.fillText((ceil*8*(1-i/4)/unit).toLocaleString(ru?'ru':'en',{maximumFractionDigits:2}),2,y+4);}
   c.setLineDash([]);
   const divisions=w<420?2:5;
   for(let i=0;i<=divisions;i++){const x=left+(right-left)*i/divisions;const time=long?DUTimeline.stampText(start+span*i/divisions,+range.value):new Date(start+span*i/divisions).toTimeString().slice(0,8);c.fillText(time,Math.min(x-15,right-45),h-4);}
   const segments=[];for(const p of data){if(!segments.length||p.time-segments.at(-1).at(-1).time>(aggregated?480000:9000))segments.push([]);segments.at(-1).push(p);}
   ['rx','tx'].forEach((key,i)=>{for(const seg of segments){const y=p=>bottom-p[key]/ceil*(bottom-top);c.strokeStyle=colors[i];c.lineWidth=2;c.lineJoin="round";c.lineCap="round";c.beginPath();seg.forEach((p,j)=>j?c.lineTo(xx(p),y(p)):c.moveTo(xx(p),y(p)));if(seg.length===1){c.fillStyle=colors[i];c.arc(xx(seg[0]),y(seg[0]),2,0,Math.PI*2);c.fill();}else{c.stroke();const g=c.createLinearGradient(0,top,0,bottom);g.addColorStop(0,colors[i]+'46');g.addColorStop(1,colors[i]+'03');c.lineTo(xx(seg.at(-1)),bottom);c.lineTo(xx(seg[0]),bottom);c.closePath();c.fillStyle=g;c.fill();}}});
   if(hover!=null&&data.length){const tm=start+span*hover,p=data.reduce((a,b)=>Math.abs(a.time-tm)<Math.abs(b.time-tm)?a:b);if(Math.abs(p.time-tm)<(aggregated?300000:7000)){c.strokeStyle=dim;c.beginPath();c.moveTo(xx(p),top);c.lineTo(xx(p),bottom);c.stroke();text(chartStatus,new Date(p.time).toLocaleTimeString()+' · ↓ '+fmt(p.rx,true)+' · ↑ '+fmt(p.tx,true));return;}}
   if(long&&!paused){text(chartStatus,DUTimeline.note()+' · '+data.length+t(' points',' точек'));return;}
   text(chartStatus,paused?t('Paused','На паузе'):Date.now()-trafficTime>9000?t('Live traffic unavailable; only received samples shown','Трафик недоступен. Показаны полученные замеры'):data.length?t('Peak ↓ ','Пик ↓ ')+fmt(Math.max(...data.map(p=>p.rx)),true)+'  ·  ↑ '+fmt(Math.max(...data.map(p=>p.tx)),true)+'  ·  '+data.length+t(' samples',' зам.'):t('Waiting for traffic','Ожидание трафика'));
  }
  canvas.onpointermove=e=>{const r=canvas.getBoundingClientRect();hover=Math.max(0,Math.min(1,(e.clientX-r.left-55)/(r.width-67)));draw();};canvas.onpointerleave=()=>{hover=null;draw();};
  canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Escape'].includes(e.key)){e.preventDefault();hover=e.key==='Escape'?null:Math.max(0,Math.min(1,(hover??1)+(e.key==='ArrowLeft'?-.05:.05)));draw();}};
  range.onchange=draw;window.addEventListener('dark-ui-mode',draw);window.addEventListener('resize',draw,{passive:true});
  const nativeDetails=E('details','wg-native-details pd-native',E('summary','',t('Native Podkop dashboard and node controls','Управление узлами и штатные показатели Podkop')));
  const nativeMount=E('div','pd-native-inner');nativeDetails.append(nativeMount);root.prepend(wrap,nativeDetails);nativeMount.append(nativeWidgets,nativeNodes);
  // A journal tab-shaped action opens the real Podkop log reader without affecting
  // LuCI tab state or form serialization.
  const logDialog=E('dialog','du-modal pd-log'),logPre=E('pre','pd-log-pre'),logSearch=E('input','du-search');logSearch.type='search';logSearch.placeholder=t('Search logs','Поиск по журналу');logSearch.setAttribute('aria-label',logSearch.placeholder);
  let rawLogs='',logBusy=false,logEpoch=0;const logState=E('span','wg-muted');
  function filterLog(){const q=logSearch.value.toLowerCase();logPre.textContent=rawLogs.split('\n').filter(l=>l.toLowerCase().includes(q)).slice(-600).join('\n')||t('No matching entries','Нет подходящих записей');}
  async function loadLog(){if(logBusy)return;const id=++logEpoch;logBusy=true;rawLogs='';text(logState,t('Loading…','Загрузка…'));text(logPre,'—');try{const r=await main.PodkopShellMethods.checkLogs();if(id!==logEpoch||!logDialog.open)return;if(!r?.success||typeof r.data!=='string')throw Error('unavailable');rawLogs=r.data.slice(-200000).replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s]+/gi,'[URL]').replace(/((?:token|secret|password|authorization|api[_-]?key)["']?\s*[:=]\s*)[^\n]+/gi,'$1[…]');filterLog();text(logState,t('Last 600 matching lines','Последние 600 подходящих строк'));}catch{if(id!==logEpoch)return;text(logPre,t('Podkop log unavailable','Журнал Podkop недоступен'));text(logState,'—');}finally{if(id===logEpoch)logBusy=false;}}
  function openLog(){if(!logDialog.open)logDialog.showModal();loadLog();}
  logSearch.oninput=filterLog;logDialog.append(E('div','pd-head',E('h3','','Podkop · '+t('Log','Журнал')),button('×',()=>logDialog.close(),'du-close')),E('div','pd-controls',logSearch,button(t('Refresh','Обновить'),loadLog,'cbi-button')),logState,logPre);document.body.append(logDialog);
  logDialog.querySelector('.du-close').setAttribute('aria-label',t('Close','Закрыть'));
  logDialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();logDialog.close();}});
  function clearLog(){logEpoch++;rawLogs='';logSearch.value='';logBusy=false;logPre.textContent='';}
  logDialog.addEventListener('close',clearLog);
  stats.append(button(t('Open log','Открыть журнал'),openLog));
  const logli=E('li','pd-logtab');const logBtn=button(t('Log','Журнал'),openLog,'pd-log-tab-button');logli.append(logBtn);tabs.append(logli);
  // Reorder only the presentation. All original native map sections remain.
  const dashTab=tabs.querySelector('li[data-tab=dashboard]');if(dashTab)tabs.prepend(dashTab);
  if(heading){heading.replaceChildren(document.createTextNode('Podkop '),E('span','pd-version',main.PODKOP_LUCI_APP_VERSION));}
  function renderRows(){const query=search.value.toLowerCase(),all=rows?.filter(r=>r.join(' ').toLowerCase().includes(query))||[];tbody.replaceChildren(...all.slice(0,150).map(r=>E('tr','',r.map(c=>E('td','',c)))));empty.hidden=all.length>0;table.hidden=!all.length;text(empty,rows===null?t('Connection details unavailable','Данные соединений недоступны'):t('No matching active connections','Нет подходящих активных соединений'));text(count,rows===null?'—':all.length+' / '+rows.length+(sourceCount>rows.length?' · '+t('Showing ','Показано ')+rows.length+' / '+sourceCount:'')+(all.length>150?' · '+t('First 150','Первые 150'):''));}
  search.oninput=renderRows;
  // Attach only to already connected native Podkop socket instances. The URI/token
  // is neither extracted nor persisted. Native socket lifecycle remains unchanged.
  let snapshot=null;
  const number=(...values)=>{for(const n of values){if(Number.isFinite(n)&&n>=0)return n;if(typeof n==='string'&&/^\d+$/.test(n)&&Number.isSafeInteger(+n))return +n;}};
  const seen=new WeakSet(),current=new Map();
  function attachSockets(){
   for(const ws of main.socket.sockets.values()){
    if(!ws||seen.has(ws))continue;seen.add(ws);
    let path;try{path=new URL(ws.url).pathname.replace(/\/+$/,'').replace(/^.*\/(traffic|connections)$/,'/$1');}catch{continue;}
    if(path!=='/connections'&&path!=='/traffic')continue;
    current.set(path,ws);
    ws.addEventListener('message',async e=>{
     if(current.get(path)!==ws||!active()||paused||document.hidden)return;
     let data;try{const raw=e.data instanceof Blob?await e.data.text():e.data instanceof ArrayBuffer?new TextDecoder().decode(e.data):e.data;
      if(current.get(path)!==ws||paused||!active()||document.hidden)return;
      data=JSON.parse(raw);}catch{return;}
     const now=Date.now();
     if(path==='/traffic'){
      if(!Number.isFinite(data?.down)||!Number.isFinite(data.up)||data.down<0||data.up<0)return;
      wsTraffic=trafficTime=now;latestRate={down:data.down,up:data.up};if(now-lastSample>=200){window.DUTimeline?.record('podkop',now/1000,[data.down,data.up]);history.push({time:now,rx:data.down,tx:data.up});history=history.filter(p=>now-p.time<=300000).slice(-1501);lastSample=now;}lastStore=main.store.get();draw();
     }else{
      if(!Array.isArray(data?.connections)&&number(data?.downloadTotal,data?.uploadTotal,data?.memory)==null)return;
      wsConn=connTime=now;observe(data.connections,now);
      snapshot={downloadTotal:data.downloadTotal,uploadTotal:data.uploadTotal,memory:data.memory,count:Array.isArray(data.connections)?data.connections.length:undefined};
      if(!Array.isArray(data.connections)){rows=null;renderRows();return;}
      sourceCount=data.connections.length;
      rows=data.connections.slice(0,2000).map(c=>{const m=c?.metadata||{};return [clean(m.sourceIP),clean(m.host||m.destinationIP),clean(m.network||m.type),clean(c?.rule),clean([c?.chains].flat().filter(Boolean).join(' → '))];});renderRows();
     }
    });
    ws.addEventListener('close',()=>{if(current.get(path)!==ws)return;current.delete(path);if(path==='/connections'){wsConn=0;if(!viaRPC){connTime=0;rows=null;renderRows();}}else{wsTraffic=0;if(!viaRPC){trafficTime=0;draw();}}});
   }
  }
  // Router-local fallback when the native dashboard cannot reach its socket.
  let query,reading=false,nextRead=0,previous=null,viaRPC=false,rpcError='',wsConn=0,wsTraffic=0;
  async function localRead(){
   const now=Date.now();
   if(reading||now<nextRead||paused||!active()||document.hidden||!root.isConnected)return;
   if(now-wsConn<7500&&now-wsTraffic<7500){previous=null;viaRPC=false;rpcError='';return;}
   reading=true;nextRead=now+3000;
   try{
    if(!query)query=(await Lc.require('rpc')).declare({object:'unified.tunnel',method:'snapshot',reject:true});
    const v=await query(),at=Date.now();
    if(!active()||paused||document.hidden||!root.isConnected){previous=null;return;}
    if(!v?.available||!Number.isFinite(v.downloadTotal)||!Number.isFinite(v.uploadTotal)){
     rpcError=v?.error||'response';previous=null;nextRead=at+7000;return;
    }
    rpcError='';viaRPC=at-wsConn>=7500||at-wsTraffic>=7500;
    if(at-wsConn>=7500){
     observe(v.samples,at);snapshot={downloadTotal:v.downloadTotal,uploadTotal:v.uploadTotal,memory:v.memory,count:v.count};
     connTime=at;sourceCount=v.count;
     rows=v.rows.map(([ip,host,dest,net,rule,chain])=>[ip,host||dest,net,rule,chain].map(clean));
     renderRows();
    }
    if(previous&&at-wsTraffic>=7500){
     const dt=(at-previous.at)/1000,down=(v.downloadTotal-previous.rx)/dt,up=(v.uploadTotal-previous.tx)/dt;
     if(dt>.5&&dt<9&&down>=0&&up>=0){
      latestRate={down,up};trafficTime=lastSample=at;
      history.push({time:at,rx:down,tx:up});history=history.filter(p=>at-p.time<=300000).slice(-1501);
      window.DUTimeline?.record('podkop',at/1000,[down,up]);draw();
     }else{trafficTime=0;latestRate=null;}
    }
    previous={at,rx:v.downloadTotal,tx:v.uploadTotal};
   }catch{rpcError='rpc';previous=null;nextRead=Date.now()+7000;}
   finally{reading=false;}
  }
  function refresh(){
   const s=lastStore=main.store.get();if(!active()||document.hidden){return;}
   attachSockets();
   const valid=usable(s.sectionsWidget),runtime=valid&&Array.isArray(s.sectionsWidget.data)?s.sectionsWidget.data:[];
   const options=configured.map(x=>({name:x['.name'],config:x}));for(const r of runtime)if(!options.find(o=>o.name===r.displayName))options.push({name:r.displayName,config:{}});
   const key=options.map(x=>x.name).join('|');if(sectionKey!==key||!selector.options.length){sectionKey=key;const old=selector.value;selector.replaceChildren(...options.map(x=>{const o=E('option','',clean(x.name));o.value=x.name;return o;}));if(options.some(x=>x.name===old))selector.value=old;}
   const selected=options.find(x=>x.name===selector.value),sec=runtime.find(x=>x.displayName===selector.value);
   const data=usable(s.servicesInfoWidget)?s.servicesInfoWidget.data:null;
   const trafficOK=Date.now()-trafficTime<9000,connOK=Date.now()-connTime<9000;
   text(stream,trafficOK&&connOK?t('Traffic and connections online','Трафик и соединения обновляются'):trafficOK?t('Connections unavailable','Нет данных о соединениях'):connOK?t('Traffic unavailable','Нет данных о скорости'):t('No traffic or connection samples','Нет замеров трафика и соединений'));
   const selectedNode=sec?.outbounds?.find?.(o=>o.selected===true);
   const latency=selectedNode?.latency;
   text(delay,Number.isFinite(latency)&&latency>0?latency+' '+t('ms','мс'):'—');
   const out=Array.isArray(sec?.outbounds)?sec.outbounds:[],running=flag(data?.singbox)===true&&flag(data?.podkop)===true;
   const off=flag(data?.podkop)===false||flag(data?.singbox)===false;
   const sample=running&&selectedNode&&!paused?JSON.stringify([selector.value,selectedNode.code,selectedNode.displayName]):'';
   if(sample!==routeSample){routeSample=sample;lastRx=stamp=0;counters.clear();resetProbe();}
   const flowing=!!sample&&connOK&&lastRx>0&&Date.now()-lastRx<9000;
   const probeNow=Date.now();
   testBtn.disabled=!canProbe()||busy||probeNow<until;
   const recent=lastProbe&&probeNow-lastProbe.at<((+interval.value||30)+5)*1000?lastProbe:null;
   const passed=recent?.ok,failed=['timeout','unreachable'].includes(recent?.error);
   const state=off?'bad':flowing||passed?'ok':failed?'bad':running&&selectedNode&&!paused?'warn':'unknown';
   const label=off?t('Services stopped','Службы остановлены'):paused?t('Paused','Пауза'):!running?t('Unknown','Нет данных'):!selectedNode?t('No selected exit','Выход не выбран'):flowing?t('Receiving via exit','Есть приём через узел'):passed?t('Exit verified','Узел доступен'):failed?t('Exit test failed','Тест узла не прошёл'):!connOK?t('No telemetry','Нет телеметрии'):t('Exit unverified','Канал не подтверждён');
   const note=passed?recent.delay+t(' ms',' мс'):failed?(recent.error==='timeout'?t('Timeout','Тайм-аут'):t('HTTPS failed','Ошибка HTTPS')):recent?.error==='tag'?t('Node tag not matched','Тег узла не найден'):t('Test unavailable','Тест недоступен');
   if(!busy)text(report,recent?note+' · '+new Date(recent.at).toLocaleTimeString():t('HTTPS · gstatic.com · while visible','HTTPS · gstatic.com · пока вкладка открыта'));
   runProbe(false);
   text(routeStatus,label);routeStatus.dataset.state=state;links.dataset.channel=state;
   routeStatus.title=t('A successful test confirms reachability. Animation indicates received data.','Тест подтверждает доступность. Анимация показывает приём данных.');
   const routeState=JSON.stringify([state,flowing,selector.value,selected?.config?.connection_type,selected?.config?.proxy_config_type,running,out.map(o=>[clean(o.displayName),o.latency,o.selected])]);
   if(routeKey!==routeState){
    routeKey=routeState;text(engineSub,clean(({selector:t('Selector','Выбор узла'),urltest:'URLTest',url:t('Proxy','Прокси')})[selected?.config?.proxy_config_type]||selected?.config?.connection_type||'—'));
    nodes.replaceChildren(...(out.length?out.slice().sort((a,b)=>Number(!!b.selected)-Number(!!a.selected)).slice(0,12).map(o=>{const on=flowing&&o.selected===true,lat=Number.isFinite(o.latency)&&o.latency>0?o.latency+' '+t('ms','мс'):'—';return E('div','pd-endpoint'+(on?' active':o.selected?(passed?' verified':' chosen'):''),icon('rack',19),E('div','',E('b','',clean(o.displayName||o.code)),muted(lat)),E('i','pd-dot'));}):[E('div','pd-endpoint',icon('rack'),E('div','',E('b','',clean(selector.value||t('No sections','Нет секций'))),muted(t('Runtime route unavailable','Маршрут исполнения недоступен'))))]));
    links.classList.toggle('pd-running',flowing);requestAnimationFrame(paintRoute);
   }
   const svc=data&&flag(data.podkop)!=null&&flag(data.singbox)!=null?{podkop:flag(data.podkop),singbox:flag(data.singbox)}:null;
   text(pod.value,svc?svc.podkop?t('Enabled','Включён'):t('Disabled','Отключён'):'—');pod.value.dataset.state=svc?svc.podkop?'ok':'bad':'unknown';
   text(sing.value,svc?svc.singbox?t('Running','Работает'):t('Stopped','Остановлен'):'—');sing.value.dataset.state=svc?svc.singbox?'ok':'bad':'unknown';
   text(stateTag,label);stateTag.dataset.state=state;stateTag.title=routeStatus.title;
   if(paused)return;
   if(!off){
    localRead();
    if(viaRPC&&connOK)text(stream,trafficOK?t('Local RPC · traffic and connections','Локальный RPC · трафик и соединения'):t('Local RPC · collecting samples','Локальный RPC · сбор замеров'));
    if(rpcError&&!connOK)text(stream,t('Local telemetry unavailable · ','Нет локальной телеметрии · ')+rpcError);
   }else{previous=null;connTime=trafficTime=0;rows=null;renderRows();viaRPC=false;}
   const bw=trafficOK&&!off?latestRate:null;
   text(rx,fmt(bw?.down,true));text(tx,fmt(bw?.up,true));
   const live=connOK&&!off?snapshot:null;
   const totals=!off&&usable(s.trafficTotalWidget)?s.trafficTotalWidget.data:null;
   const sys=!off&&usable(s.systemInfoWidget)?s.systemInfoWidget.data:null;
   const down=number(live?.downloadTotal,totals?.downloadTotal),up=number(live?.uploadTotal,totals?.uploadTotal);
   text(dl,fmt(down));text(ul,fmt(up));
   text(connections,number(live?.count,sys?.connections)??'—');text(memory,fmt(number(live?.memory,sys?.memory)));
   text(since,off?t('Service inactive','Служба неактивна'):down==null&&up==null?t('No counters from Podkop','Podkop не передал счётчики'):live&&number(live.downloadTotal,live.uploadTotal)!=null?t('Since sing-box start','За время работы процесса'):t('Last Podkop totals','Последние данные Podkop'));
   if(rows!==null&&Date.now()-connTime>9000){rows=null;renderRows();}
   if(painted!==trafficTime||!trafficTime||Date.now()-trafficTime>=9000)draw();
  }
  selector.onchange=()=>{routeKey='';refresh();};
  const timer=setInterval(()=>{if(!root.isConnected){clearInterval(timer);return;}refresh();},1000);
  window.addEventListener('pagehide',()=>{clearInterval(timer);routeObserver.disconnect();clearLog();rows=null;history=[];tbody.replaceChildren();},{once:true});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  const nativeSummary=map.querySelector(':scope > .du-summary');if(nativeSummary)nativeSummary.hidden=true;
  // Hide old summary even if its async read finishes later.
  map.classList.add('pd-enhanced');root.classList.add('pd-ready');
  tabs.addEventListener('click',()=>setTimeout(()=>{if(!active()){previous=null;rows=null;tbody.replaceChildren();}refresh();paintRoute();},100));
  if(!location.hash&&dashTab)dashTab.querySelector('a')?.click();
  refresh();renderRows();
 }catch(e){console.warn('Podkop dashboard unavailable');}
}
})();
