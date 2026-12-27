(()=>{
'use strict';
const paths={
archiveBox:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
updateArrows:'M3 10a9 9 0 0 1 15-4l3 3m0-5v5h-5M21 14a9 9 0 0 1-15 4l-3-3m0 5v-5h5',
ledBulb:'M9 16c0-3-4-3.5-4-7a7 7 0 1 1 14 0c0 3.5-4 4-4 7zM9.5 19h5M11 22h2',
restartArrow:'M3 4v6h6M3.3 10a9 9 0 1 1 .6 6',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
devices:'M10 17H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2M8 17v3M5 20h6M14 10h8v11h-8zM17.5 18h1',
net:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM5 16v-4h14v4M12 8v4',
wifi:'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6.3 6.3 0 0 1 8 0M11.5 20h1',
pod:'M4 16a3 3 0 1 0 1 0zM19 2a3 3 0 1 0 1 0zM7 19h10a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 1 1 0-7h9',
guard:'M12 2c3 2 6 3 9 3 0 10-2.5 13-9 17C5.5 18 3 15 3 5c3 0 6-1 9-3zM8 12l3 3 5-6',
log:'M5 2h10l4 4v16H5zM9 8h3M9 12h6M9 16h6',
gear:'M10 2h4l.7 2.7 2 .9 2.5-1.3 2.1 3.5-2 2.1v4.2l2 2-2.1 3.6-2.5-1.4-2 .9L14 22h-4l-.7-2.8-2-.9-2.5 1.4L2.7 16l2-2v-4l-2-2.2 2.1-3.5 2.5 1.3 2-.9zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
activity:'M2 12h5l4-9 4 18 3-9h4',
chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3',
ram:'M2 6h20v12H2zM5 10v3M9 10v3M13 10v3M17 10v3M6 18v2M12 18v2M18 18v2',
temp:'M9 14V5a3 3 0 0 1 6 0v9a4.5 4.5 0 1 1-6 0M12 9v9M18 6h2M18 10h2',
router:'M2 13h20v7H2zM5 13V4M19 13V4M6 16.5h.2M10 16.5h.2M14 16.5h.2',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5 20 20M20 4l-1.5 1.5M4 20l1.5-1.5',
moon:'M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11',
rack:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h.5M6 17.5h.5M14 6.5h4M14 17.5h4',
phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2zM11 18h2',
menu:'M3 6h18M3 12h18M3 18h18',x:'M5 5l14 14M19 5 5 19',chev:'M9 6l6 6-6 6',
pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8z',
down:'M12 3v18M5 14l7 7 7-7',up:'M12 21V3M5 10l7-7 7 7',
port:'M2 4h20v13h-6v3H8v-3H2zM6 8v3M10 8v3M14 8v3M18 8v3',
tv:'M2 4h20v13H2zM12 17v3M7 20h10'
};
const ru=document.documentElement.lang.startsWith('ru'),t=(en,r)=>ru?r:en;
const E=(tag,cls,...kids)=>{const n=document.createElement(tag);if(cls)n.className=cls;for(const k of kids.flat())if(k!=null)n.append(k instanceof Node?k:document.createTextNode(String(k)));return n;};
const icon=(name,size=18)=>{
 const n=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(n.namespaceURI,'path');
 for(const [k,v] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))n.setAttribute(k,v);
 p.setAttribute('d',paths[name]||paths.grid);n.append(p);return n;
};
const button=(txt,fn,cls='du-link')=>{const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;};
const field=(s)=>{const n=E('input','du-search');n.type='search';n.placeholder=s;n.setAttribute('aria-label',s);return n;};
const lower=v=>String(v||'').toLocaleLowerCase();
const link=(end)=>[...document.querySelectorAll('#topmenu a[href]')].find(a=>a.pathname.endsWith('/'+end));
const badge=(s,good)=>E('span','wg-pill '+(good?'good':''),s);
const tab=(n)=>{const b=document.querySelector('#view .cbi-tabmenu li[data-tab="'+CSS.escape(n)+'"] a');if(b)b.click();};
function clients(card,leases){
 const d=E('dialog','du-modal ux-clients'),list=E('div','du-clientlist'),q=field(t('Hostname, IP or MAC','Имя, IP или MAC'));
 const family=E('select','ux-family'),total=E('span','wg-muted');
 family.setAttribute('aria-label',t('Address family','Семейство адресов'));
 family.append(new Option(t('All addresses','Все адреса'),''),new Option('IPv4','IPv4'),new Option('IPv6','IPv6'));
 const close=button('×',()=>d.close(),'du-close');close.setAttribute('aria-label',t('Close','Закрыть'));
 let request=0;
 const show=async()=>{if(!d.open)d.showModal();const seq=++request;list.replaceChildren(E('p','wg-muted',t('Loading…','Загрузка…')));
 try{const x=await leases();if(!d.open||seq!==request)return;
 const rows=[...(x.dhcp_leases||[]).map(o=>[o,'IPv4']),...(x.dhcp6_leases||[]).map(o=>[o,'IPv6'])].filter(([o])=>o.expires===false||o.expires>0).map(([o,f])=>[o.hostname||'—',o.ipaddr||o.ip6addr||o.ip6addrs?.join(', ')||'—',o.macaddr||o.duid||'—',f,o.expires===false?t('Unlimited','Бессрочно'):Math.ceil(o.expires/60)+t(' min',' мин')]);
 const render=()=>{
  const found=rows.filter(a=>(!family.value||a[3]===family.value)&&lower(a.join(' ')).includes(lower(q.value)));
  total.textContent=found.length+' / '+rows.length;
  const row=(tag,values)=>E('tr','',values.map(v=>E(tag,'',v)));
  list.replaceChildren(E('table','ux-leases',E('thead','',row('th',[t('Device','Устройство'),t('Address','Адрес'),'MAC / DUID',t('Protocol','Протокол'),t('Remaining','Осталось')])),E('tbody','',found.map(a=>row('td',a)))));
  if(!found.length)list.append(E('p','wg-muted',t('No matching leases','Подходящих аренд нет')));
 };
 q.oninput=family.onchange=render;render();
 }catch{list.textContent=t('Lease data unavailable','Данные об арендах недоступны');}};
 d.append(E('div','wg-spread',E('h3','',t('Active DHCP leases','Действующие аренды DHCP')),close),E('div','du-toolbar',q,family,total,button(t('Refresh','Обновить'),show,'cbi-button')),list);document.body.append(d);
 card.querySelector('.wg-card-head').append(button(t('View all','Все клиенты'),show));
 if(location.hash==='#clients')show();window.addEventListener('hashchange',()=>{if(location.hash==='#clients')show();else if(d.open)d.close();});
 d.addEventListener('close',()=>{request++;list.replaceChildren();q.value=family.value='';total.textContent='';q.oninput=family.onchange=null;if(location.hash==='#clients')history.replaceState(null,'',location.pathname+location.search);});
}
window.DarkUI={icon,clients};
const Lc=window.L,view=document.getElementById('view'),path=Lc?.env?.dispatchpath?.slice(1).join('/')||'';
if(!view||!path)return;
const page=path.split('/').pop();document.body.dataset.du=page;document.body.dataset.duPath=path;
const config=async(name)=>{const uci=await Lc.require('uci');await uci.load(name);return uci;};
const line=(a,b)=>E('div','du-line',E('span','',a),E('b','',b??'—'));
const item=(ico,title,value,note)=>E('div','du-tile',E('div','du-tile-head',icon(ico),E('span','',title)),E('strong','',value),note?E('small','',note):null);
const tiles=(...nodes)=>E('div','du-tiles',nodes);
const box=(name,title,...kids)=>E('section','du-box',E('div','du-title',icon(name,20),E('h3','',title)),kids);
const summary=E('div','du-summary');
const bytes=b=>Number.isFinite(b)?b>1073741824?(b/1073741824).toFixed(2)+' GiB':b>1048576?(b/1048576).toFixed(1)+' MiB':(b/1024).toFixed(1)+' KiB':'—';
const content=()=>view.querySelector('.cbi-map')||view;
function addSummary(){
 const root=content(),first=root.querySelector(':scope > .cbi-section,:scope > .cbi-tabmenu,:scope > .cbi-map-descr,:scope > div:not(.cbi-page-actions):not(.du-summary)');
 if(first)first.before(summary);else root.prepend(summary);
 if(['network/network','network/wireless'].includes(path)&&!root.querySelector(':scope > h2'))summary.before(E('h2','du-heading',page==='network'?t('Interfaces','Интерфейсы'):'Wi-Fi'));
 if(page==='startup'&&view.querySelector('h2'))view.querySelector('h2').after(summary);
}
function monitor(table,callback){
 let frame;const run=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(callback);};
 new MutationObserver(run).observe(table,{childList:true,subtree:true});callback();
}
function processes(table,services){
 const q=field(services?t('Find a service','Поиск службы'):t('PID, user or command','PID, пользователь или команда')),count=E('b','du-total');
 const filter=E('select','du-service-mode');filter.setAttribute('aria-label',t('Autostart','Автозапуск'));
 filter.append(new Option(t('All services','Все службы'),''),new Option(t('Enabled','Автозапуск включён'),'yes'),new Option(t('Disabled','Автозапуск выключен'),'no'));
 const bar=E('div','du-toolbar',q,services?filter:null,count);table.before(bar);
 const serviceInfo={
  dnsmasq:['network/dhcp','DHCP / DNS','net'],firewall:['network/firewall/zones',t('Firewall zones','Зоны межсетевого экрана'),'guard'],
  podkop:['services/podkop',t('Selective routing','Выборочная маршрутизация'),'pod'],
  network:['network/network',t('Interfaces','Сетевые интерфейсы'),'net'],dropbear:['system/admin/dropbear',t('SSH access','Доступ по SSH'),'rack'],
  uhttpd:['system/admin/uhttpd',t('Web server','Веб-сервер LuCI'),'globe'],cron:['system/crontab',t('Scheduler','Планировщик'),'time'],
  log:['status/logs/syslog',t('Event log','Системный журнал'),'log'],odhcpd:['network/dhcp','DHCPv6 / RA','net'],
  sysntpd:['system/system',t('Time sync','Синхронизация времени'),'time'],adguardhome:['services/unified-adguardhome',t('DNS filtering','Фильтрация DNS'),'guard']
 };
 const choices=services?tiles():null;
 if(services){
  summary.append(choices);
  for(const [key,ico,title] of [['','rack',t('Init scripts','Все службы')],['yes','play',t('Enabled at boot','В автозапуске')],['no','pause',t('Disabled at boot','Вне автозапуска')]]){
   const b=button('',()=>{filter.value=key;update();},'du-tile du-choice');
   b.dataset.key=key;b.append(E('span','du-tile-head',icon(ico),title),E('strong','','—'));choices.append(b);
  }
  table.classList.add('du-services-table');
 }
 const update=()=>{
  const rows=[...table.querySelectorAll('tr')].filter(r=>r.cells.length>1&&r.cells[0].tagName==='TD');
  let visible=0;for(const r of rows){
   r.hidden=(services&&!!filter.value&&!!r.querySelector('button.cbi-button-positive')!==(filter.value==='yes'))||!lower([...r.cells].slice(0,services?2:3).map(n=>n.textContent).join(' ')).includes(lower(q.value));if(!r.hidden)visible++;
   if(services&&!r.cells[1].dataset.svc){
    const c=r.cells[1],name=c.textContent.trim(),[dest,label,mark]=serviceInfo[lower(name)]||[],url=dest&&link(dest);
    const title=E(url?'a':'b','du-svc-name',name,url?icon('chev',14):null);
    if(url)title.href=url.href;
    c.dataset.svc=name;c.replaceChildren(E('div','du-svc',icon(mark||'gear'),E('div','',title,label?E('small','wg-muted',label):null)));
   }
   if(!services){
    const btns=r.lastElementChild.querySelectorAll('button');
    if(btns.length===3&&!btns[0].dataset.du){['HUP','TERM','KILL'].forEach((sign,i)=>{const b=btns[i];b.dataset.du=sign;b.title=b.textContent+' (SIG'+sign+')';b.setAttribute('aria-label',b.title);b.textContent=sign;});}
    for(const k of [3,4]){const n=r.cells[k];if(n)n.style.setProperty('--level',Math.max(0,Math.min(100,parseFloat(n.textContent)||0))+'%');}
   }
  }
  count.textContent=visible+' / '+rows.length;
  const max=(i)=>rows.slice().sort((a,b)=>parseFloat(b.cells[i].textContent)-parseFloat(a.cells[i].textContent))[0];
  const stat=(i,title)=>{const r=max(i);return item(i===3?'chip':'ram',title,r?.cells[i].textContent||'—',r?'PID '+r.cells[0].textContent:'');};
  if(!services)summary.replaceChildren(tiles(item('rack',t('Processes','Процессы'),rows.length),stat(3,t('Highest CPU','Максимум CPU')),stat(4,t('Highest memory','Максимум памяти'))));
  else {const on=rows.filter(r=>r.querySelector('button.cbi-button-positive')).length;[rows.length,on,rows.length-on].forEach((value,i)=>{const b=choices.children[i];b.querySelector('strong').textContent=value;b.setAttribute('aria-pressed',String(filter.value===b.dataset.key));});}
 };
 filter.onchange=q.oninput=update;monitor(table,update);
}
function logPanel(src){
 const q=field(t('Search events','Поиск по событиям')),levels=E('select','du-level'),list=E('div','du-loglist'),stats=tiles(),tot=E('span','wg-muted');
 const raw=E('details','wg-native-details',E('summary','',t('LuCI filters and raw log','Фильтры LuCI и исходный журнал')));
 const parent=src.closest('.cbi-section')||src;
 const block=box('log',t('Events','События'));
 levels.setAttribute('aria-label',t('Severity','Важность'));
 for(const [v,s] of [['',t('All levels','Все уровни')],['info',t('Information','Информация')],['warn',t('Warnings','Предупреждения')],['error',t('Errors','Ошибки')]])levels.append(new Option(s,v));
 let cache='',rows=[],filtered=[],hold=false;
 function render(){
  filtered=rows.filter(r=>(!levels.value||levels.value===r.kind)&&lower(r.raw).includes(lower(q.value)));
  tot.textContent=filtered.length+' / '+rows.length;
  list.replaceChildren(...filtered.slice(-300).reverse().map(r=>E('div','du-event '+r.kind,E('time','',r.time),E('b','',r.level),E('span','',r.source),E('code','',r.msg))));
  if(!filtered.length)list.append(E('p','wg-muted',t('No matching events','Подходящих событий нет')));
  if(filtered.length>300)list.append(E('p','wg-muted',t('Latest 300 shown. Export includes all matches.','Показаны последние 300. В файл попадут все найденные записи.')));
 }
 const sync=()=>{if(hold||document.hidden||!src.isConnected||cache===src.value)return;cache=src.value;
  rows=cache.split('\n').filter(Boolean).map(raw=>{const kernel=page==='dmesg'&&raw.match(/^\[\s*(\d+(?:\.\d+)?)\]\s*(.*)$/);
  if(kernel)return {raw,time:'+'+Number(kernel[1]).toFixed(2)+t(' s',' с'),source:'kernel',level:'KERN',kind:'info',msg:kernel[2]};
  const a=raw.match(/^\[([^\]]+)\]\s*([^.\s]+)\.([a-z0-9]+):?\s*(.*)$/i);const lev=a?.[3]||'log';
  return {raw,time:a?.[1].match(/\d\d:\d\d:\d\d/)?.[0]||'—',source:a?.[2]||'—',level:lev.toUpperCase(),kind:/err|crit|emerg|alert/i.test(lev)?'error':/warn/i.test(lev)?'warn':'info',msg:a?.[4]||raw};});
  const total=k=>rows.filter(r=>r.kind===k).length;stats.replaceChildren(item('activity',t('Information','Информация'),total('info')),item('guard',t('Warnings','Предупреждения'),total('warn')),item('log',t('Errors','Ошибки'),total('error')));render();};
 const pause=button(t('Pause','Пауза'),()=>{hold=!hold;pause.textContent=hold?t('Resume','Продолжить'):t('Pause','Пауза');sync();},'btn');
 const save=button(t('Save TXT','Скачать TXT'),()=>{const a=E('a');a.href=URL.createObjectURL(new Blob([filtered.map(r=>r.raw).join('\n')],{type:'text/plain;charset=utf-8'}));a.download='openwrt-log.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);},'btn');
 q.oninput=levels.onchange=render;
 block.append(E('div','du-toolbar',q,levels,tot,pause,save),list);parent.before(stats,block,raw);raw.append(parent);sync();const id=setInterval(()=>{if(!src.isConnected)clearInterval(id);else sync();},2500);
}
function networkCards(uci,net){
 const grid=tiles();summary.append(grid);
 const init=async()=>{
  const ns=await net.getNetworks();
  for(const n of ns){const name=n.getName();if(name==='loopback')continue;
   const dev=n.getL3Device(),row=document.getElementById('cbi-network-'+name),edit=row?.querySelector('.cbi-button-edit');
   const b=box(name==='lan'?'net':'globe',name.toUpperCase());b.classList.add('du-iface');
   b.firstChild.append(badge(n.isUp()?t('Up','Активен'):t('Down','Отключён'),n.isUp()));
   b.append(E('div','du-caption',(dev?.getName()||'—')+' · '+(n.getI18n?.()||n.getProtocol()||'—')),E('strong','du-address',n.getIPAddr()||n.getIP6Addr?.()||'—'),line('RX / TX',bytes(dev?.getRXBytes())+' / '+bytes(dev?.getTXBytes())),line('MTU',dev?.getMTU?.()));
   if(dev&&dev.getName()&&grid.children.length<6){
    const spark=E('canvas','du-spark');spark.width=300;spark.height=84;spark.setAttribute('aria-label',t('RX traffic history','История входящего трафика'));
    const draw=async()=>{const r=await Lc.require('rpc'),raw=await r.declare({object:'luci',method:'getRealtimeStats',params:['mode','device'],expect:{result:[]}})('interface',dev.getName());
     const a=[];for(let i=1;i<raw.length;i++){const dt=raw[i][0]-raw[i-1][0],delta=raw[i][1]-raw[i-1][1];if(dt>0&&dt<10&&delta>=0)a.push(delta/dt);}
     if(a.length<2)return;const paint=()=>{const ctx=spark.getContext('2d'),max=Math.max(1,...a);const ink=getComputedStyle(document.documentElement).getPropertyValue('--du-rx').trim()||'#3ee2c1';ctx.clearRect(0,0,300,84);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.beginPath();
     a.forEach((v,i)=>{const x=i*300/(a.length-1),y=81-75*v/max;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();ctx.lineTo(300,84);ctx.lineTo(0,84);ctx.closePath();const grad=ctx.createLinearGradient(0,0,0,84);grad.addColorStop(0,ink+'59');grad.addColorStop(1,ink+'04');ctx.fillStyle=grad;ctx.fill();};paint();window.addEventListener('dark-ui-mode',paint);b.append(spark);};draw().catch(()=>{});
   }
   if(edit){const action=button(t('Edit','Изменить'),()=>document.getElementById('cbi-network-'+name)?.querySelector('.cbi-button-edit')?.click());action.disabled=edit.disabled;b.append(action);}
   grid.append(b);
  }
 };return init();
}
function zones(u){
 const group=tiles(),defined=u.sections('firewall','zone').filter(z=>z.name),rules=u.sections('firewall','forwarding');
 const byName=new Map(defined.map(z=>[z.name,z]));
 const policy=(value)=>E('b','du-policy '+(value==='ACCEPT'?'yes':value==='REJECT'?'maybe':''),value||t('Default','По умолчанию'));
 const edit=z=>(document.getElementById('cbi-firewall-'+z['.name'])||view.querySelector('tr[data-sid="'+CSS.escape(z['.name'])+'"]'))?.querySelector('.cbi-button-edit');
 const open=z=>{const b=edit(z);if(b&&!b.disabled)b.click();};
 for(const z of defined){
  const tile=box(z.name==='lan'?'net':'globe',z.name.toUpperCase());tile.classList.add('du-zone');
  if(edit(z)){const b=button(t('Edit','Изменить'),()=>open(z));b.disabled=edit(z).disabled;tile.firstChild.append(b);}
  const metrics=E('div','du-policies');for(const [k,l] of [['input',t('Input','Входящий')],['output',t('Output','Исходящий')],['forward',t('Forward','Пересылка')]])
   metrics.append(E('div','',E('small','',l),policy(z[k])));
  tile.append(metrics,E('div','du-zoneline',E('span','wg-muted',t('Networks','Сети')+' · '+([z.network].flat().filter(Boolean).join(', ')||'—')),badge('NAT · '+(z.masq==='1'?t('On','Вкл.'):t('Off','Выкл.')),z.masq==='1')));group.append(tile);
 }
 summary.append(group);
 const map=box('route',t('Zone forwarding','Пересылка между зонами'));
 map.classList.add('du-fwmap');
 const select=E('select','du-fw-from');select.setAttribute('aria-label',t('Source zone','Зона отправления'));
 select.append(new Option(t('All sources','Все источники'),''));
 for(const z of defined)select.append(new Option(z.name.toUpperCase(),z.name));
 if(defined.length>5)select.value=defined[0].name;
 map.firstChild.append(select);
 const rows=E('div','du-paths');map.append(rows,E('p','wg-muted',t('Forwardings only. Traffic rules and policies may affect access.','Показаны прямые пересылки. На доступ также влияют политики и правила трафика.')));
 function render(){
  const children=[];
  for(const z of defined){
   if(select.value&&z.name!==select.value)continue;
   for(const to of defined){
    if(z===to)continue;
    const found=rules.filter(r=>r.src===z.name&&r.dest===to.name),ok=found.some(r=>!['0','false','off','no'].includes(String(r.enabled)));
    const on=ok?t('Forwarding enabled','Есть пересылка'):found.length?t('Disabled','Отключена'):t('No forwarding','Нет пересылки');
    const action=button(t('Edit','Изменить'),()=>open(z),'du-link du-edit-path');
    action.setAttribute('aria-label',t('Edit source zone','Изменить исходную зону')+' '+z.name+' → '+to.name);
    action.disabled=!edit(z)||edit(z).disabled;
    const pill=n=>E('b','du-zone-mark',n.toUpperCase());
    children.push(E('div','du-pathrow'+(ok?' on':''),pill(z.name),E('div','du-connector',E('span','',on)),pill(to.name),action));
   }
  }
  rows.replaceChildren(...(children.length?children:[E('p','wg-muted',t('Two or more zones required','Нужно не менее двух зон'))]));
 }
 render();select.onchange=render;
 summary.append(map);
 // Edit the actual LuCI dropdown inside its dialog. Nothing is written here.
 Lc.require('dom').then(dom=>{
  function addLinks(){
   const widget=document.querySelector('.modal [id^="cbid.firewall."][id$=".out"].cbi-dropdown');
   if(!widget||widget.dataset.mapped)return;
   const source=defined.find(z=>widget.id==='cbid.firewall.'+z['.name']+'.out');
   const field=dom.findClassInstance(widget),anchor=widget.closest('.cbi-value');
   if(!source||!field?.getValue||!field?.setValue||!anchor)return;
   widget.dataset.mapped='1';
   const items=E('div','du-targets'),panel=E('section','du-editor',E('strong','',t('Forward from ','Пересылка из ')+source.name.toUpperCase()),items,E('small','wg-muted',t('Changes stay in this dialog until you save.','Изменения попадут в форму после сохранения диалога.')));
   anchor.before(panel);
   const get=()=>[field.getValue()].flat().filter(Boolean);
   const refresh=()=>{const values=get();for(const b of items.children){const yes=values.includes(b.dataset.zone);
    b.setAttribute('aria-pressed',String(yes));b.lastChild.textContent=yes?t('Enabled','Включена'):t('Off','Нет');
    b.disabled=widget.hasAttribute('disabled')||widget.classList.contains('disabled')||edit(source)?.disabled===true;}};
   for(const z of byName.values())if(z!==source&&widget.querySelector('li[data-value="'+CSS.escape(z.name)+'"]')){
    const b=button('',()=>{const vals=get();field.setValue(vals.includes(z.name)?vals.filter(v=>v!==z.name):vals.concat(z.name));widget.dispatchEvent(new Event('change',{bubbles:true}));refresh();},'du-path-target');
    b.dataset.zone=z.name;b.append(E('b','',source.name+' → '+z.name),E('span',''));items.append(b);
   }
   if(!items.children.length)panel.remove();
   refresh();widget.addEventListener('change',refresh);new MutationObserver(refresh).observe(widget,{attributes:true,childList:true,subtree:true,attributeFilter:['selected','disabled']});
  }
  let scheduled=false;
  new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;addLinks();});}}).observe(document.body,{childList:true,subtree:true});
  addLinks();
 }).catch(()=>{});
}
function rulesTable(){
 const table=view.querySelector('table[id],.cbi-section-table');
 if(!table)return;
 const q=field(t('Find rule, port or host','Правило, адрес или порт')),counter=E('b','du-total');
 const filter=E('select','du-fw-filter');filter.setAttribute('aria-label',t('Rule status','Состояние правила'));
 for(const [v,label] of [['',t('All rules','Все правила')],['on',t('Enabled','Включены')],['off',t('Disabled','Отключены')]])filter.append(new Option(label,v));
 const bar=E('div','du-toolbar du-rule-filter',q,filter,counter);table.before(bar);
 const update=()=>{
  const rows=[...table.querySelectorAll('tr[data-sid]')];let count=0,toggles=0;
  for(const row of rows){
   const cb=row.querySelector('[data-name=enabled] input[type=checkbox], [data-field$=".enabled"] input[type=checkbox]');
   if(cb)toggles++;
   const ok=(!cb||!filter.value||cb.checked===(filter.value==='on'))&&lower(row.textContent).includes(lower(q.value));
   row.classList.toggle('du-no-match',!ok);if(ok)count++;
  }
  filter.hidden=!toggles;bar.hidden=!rows.length;counter.textContent=count+' / '+rows.length;
 };
 q.oninput=filter.onchange=update;monitor(table,update);table.addEventListener('change',update);
}
function diagnosticPanels(){
 const commands=[...view.querySelectorAll('.diag-action')];if(!commands.length)return;
 const host=commands[0].closest('table');if(!host)return;
 const controls=commands.map(n=>n.parentElement);
 const labels=['Ping','Traceroute','DNS','ARP'];
 const log=E('div','du-recent'),recent=box('time',t('Recent commands','Последние команды'),log);
 recent.classList.add('du-diaghistory');log.append(E('p','wg-muted',t('No commands run yet','Команды ещё не запускались')));
 const running=[];
 for(const [i,el] of controls.entries()){
  el.querySelector('.diag-action').addEventListener('click',ev=>{
   if(ev.target.closest('.more,.open')||!ev.target.closest('button,.cbi-button'))return;
   const val=el.querySelector('input,select')?.value;if(!val)return;
   running.unshift([i,val,new Date().toLocaleTimeString()]);running.length=Math.min(6,running.length);
   log.replaceChildren(...running.map(([j,v,stamp])=>{
    const l=button('',()=>{const input=controls[j].querySelector('input,select');input.value=v;input.focus();},'du-reuse');
    l.append(E('b','',labels[j]||''),E('span','',v),E('small','wg-muted',stamp));return l;
   }));
  });
 }
 host.classList.add('du-diagnostics-grid');
 const root=content();root.classList.add('ux-aside');summary.append(recent);
}
function adminLook(){
 const body=document.querySelector('#view');if(!body)return;
 if(path.startsWith('system/admin/')){
  const panels=[...body.querySelectorAll('.cbi-section')];panels.forEach((section,i)=>{
   section.classList.add('du-setting-card');const h=section.querySelector(':scope > h3');if(!h&&i===0) section.prepend(E('div','du-title',icon('guard'),E('h3','',body.querySelector('h2')?.textContent||t('Access','Доступ'))));
  });
 }
 if(path==='system/crontab'){
  const ta=body.querySelector('textarea');if(ta){
   const count=E('span','wg-muted'),label=E('div','du-title',icon('time'),E('h3','',t('Scheduled jobs','Задания cron')),count);
   const n=()=>{count.textContent=t('Active lines · ','Строк без комментариев · ')+ta.value.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('#')).length;};ta.before(label);ta.addEventListener('input',n);n();
  }
 }
}
function wireless(u){
 const group=tiles();
 for(const r of u.sections('wireless','wifi-device')){
  const ifs=u.sections('wireless','wifi-iface').filter(i=>i.device===r['.name']);
  const b=box('wifi',r.band?.replace('2g','2.4g').replace('g',t(' GHz',' ГГц'))||r['.name']);b.classList.add('ux-radio');b.append(icon('wifi',77));
  b.firstChild.append(badge(r.disabled==='1'?t('Disabled','Отключён'):t('Enabled','Включён'),r.disabled!=='1'));
  b.append(line(t('Channel','Канал'),[r.channel||'auto',r.htmode].filter(Boolean).join(' · ')),line('SSID',ifs.map(i=>i.ssid||i['.name']).join(', ')||'—'));
  const modes=[...new Set(ifs.map(i=>i.mode||'—'))].join(' · ');
  b.append(line(t('Mode','Режим'),modes||'—'),line(t('Security','Защита'),[...new Set(ifs.map(i=>i.encryption||'—'))].join(' · ')||'—'));
  for(const iface of ifs){
   const row=document.getElementById('cbi-wireless-'+iface['.name']);
   const target=row?.querySelector('.cbi-button-edit,.cbi-button-action:last-child');
   if(target?.classList.contains('cbi-button-edit')){const b1=button(t('Edit ','Настроить ')+(iface.ssid||iface['.name']),()=>target.click());b1.disabled=target.disabled;b.append(b1);}
  }
  group.append(b);
 }summary.append(group);
}
function podkop(u){
 const sections=u.sections('podkop','section'),s=u.sections('podkop','settings')[0]||{};
 const route=box('pod',t('Routing configuration','Схема маршрутизации'));
 const flows=E('div','du-flow');
 const sources=[s.source_network_interfaces].flat().filter(Boolean);
 const inputs=E('div','du-hop',icon('devices',23),E('b','',sources.join(', ')||'LAN'));
 const target=E('div','du-target');
 for(const section of sections)target.append(E('div','du-dest',icon('rack'),E('b','',section['.name']),E('small','',section.connection_type||'—')));
 if(!sections.length)target.append(E('span','wg-muted',t('No sections','Нет секций')));
 flows.append(inputs,icon('chev'),E('div','du-hop core',icon('pod',24),E('b','','sing-box')),icon('chev'),target);
 route.append(flows);const params=box('gear',t('Parameters','Параметры'),line(t('Sections','Секций'),sections.length),line('DNS',s.dns_type?.toUpperCase()),line(t('List updates','Обновление списков'),s.update_interval));
 summary.append(E('div','du-pod',route,params));
}
async function packages(){
 const rpc=await Lc.require('rpc'),info=rpc.declare({object:'system',method:'info'}),x=await info();
 const group=tiles();const root=x.root||{};
 const metric=item('rack',t('Free on /','Свободно на /'),bytes((root.total-root.used)*1024));group.append(metric);
 const tools=view.querySelector('.cbi-section .controls');
 if(tools?.children.length===5&&tools.querySelector('#disk-space-label')){
  const toggle=button('',()=>{const more=tools.classList.toggle('du-more');toggle.setAttribute('aria-expanded',String(more));},'du-link du-tools-toggle');
  toggle.append(icon('gear',16),t('Installation and repositories','Установка и репозитории'),icon('chev',16));
  toggle.setAttribute('aria-expanded','false');
  tools.classList.add('du-pkg-tools');
  tools.append(toggle);
 }
 const modes=[...view.querySelectorAll('li[data-mode]')];
 const pager=view.querySelector('.controls > .pager .text'),entries=[];
 for(const li of modes){
  const a=li.querySelector('a');if(!a)continue;
  const b=button('',()=>{a.click();a.scrollIntoView({block:'center',behavior:'smooth'});},'du-package');
  const status=E('small','wg-muted');
  b.append(icon(({installed:'rack',updates:'up',available:'grid'})[li.dataset.mode]||'grid'),E('span','du-package-title',E('b','',a.textContent),status),icon('chev',16));
  group.append(b);entries.push({li,b,status});
 }
 function sync(){
  const text=pager?.textContent.trim()||'';
  for(const {li,b,status} of entries){
   const selected=li.classList.contains('cbi-tab');
   b.setAttribute('aria-pressed',String(selected));
   status.textContent=selected?text:'';
  }
 }
 const watch=new MutationObserver(sync);
 for(const {li} of entries)watch.observe(li,{attributes:true,attributeFilter:['class']});
 if(pager)watch.observe(pager,{characterData:true,childList:true,subtree:true});
 window.addEventListener('pagehide',()=>watch.disconnect(),{once:true});sync();
 summary.append(group);
}
async function enhance(){
 addSummary();adminLook();
 const table=view.querySelector('table');
 if(path==='network/diagnostics'){
  for(const [i,n] of [...view.querySelectorAll('.diag-action')].entries()){const title=['Ping','Traceroute','DNS','ARP'][i];if(title)n.parentElement.prepend(E('div','du-title',icon(['activity','net','globe','devices'][i]),E('h3','',title)));}
  diagnosticPanels();const output=view.querySelector('#command-output');if(output){const ta=output.querySelector('textarea');const clear=button(t('Clear','Очистить'),()=>{ta.textContent='';ta.value='';ta.defaultValue='';});output.prepend(E('div','du-title',icon('log'),E('h3','',t('Output','Результат')),clear));}
  return;
 }
 if(path==='status/nftables/iptables'){
  const dest=link('status/nftables');
  if(dest){
   const b=box('guard',t('Legacy iptables','Устаревший интерфейс iptables'),E('span','wg-muted',t('If no legacy rules appear, check the nftables rules used by Firewall4.','Если старые правила не отображаются, откройте текущие правила nftables для Firewall4.')));
   b.classList.add('du-legacy');
   const a=E('a','du-link',t('View nftables','Открыть nftables'),icon('chev',16));a.href=dest.href;b.append(a);summary.append(b);
  }
  return;
 }
 if(path.startsWith('status/routes')||path==='status/nftables'){
  const q=field(t('Filter rows by address or text','Поиск по адресу или тексту')),count=E('b','du-total');
  const scope=view;
  if(scope){const bar=E('div','du-toolbar',q,count);summary.append(bar);
   const update=()=>{const rows=[...scope.querySelectorAll('tr')].filter(r=>r.cells.length>1&&r.cells[0].tagName==='TD'&&!r.closest('.wg-native-details'));let n=0;
    for(const row of rows){row.hidden=!lower(row.textContent).includes(lower(q.value));if(!row.hidden)n++;}
    const v=n+' / '+rows.length;if(count.textContent!==v)count.textContent=v;};
   q.oninput=update;monitor(scope,update);
  }
  return;
 }
 if(path.startsWith('system/admin/')){
  const panel=box('guard',t('Administration','Администрирование'));
  for(const a of document.querySelectorAll('#tabmenu a')){if(!a.href||a.pathname===location.pathname||a.origin!==location.origin)continue;const l=E('a','wg-shortcut',icon('chev',15),a.textContent);l.href=a.href;panel.append(l);}
  if(panel.children.length>1){summary.append(panel);content().classList.add('ux-aside');}
 }
 if(path==='system/crontab'||page==='sshkeys'||page==='repokeys'||page==='password'||page==='dropbear'||page==='uhttpd'){
  for(const a of document.querySelectorAll('#tabmenu a')){if(!a.querySelector('svg'))a.prepend(icon(a.pathname.endsWith('password')?'guard':a.pathname.endsWith('uhttpd')?'globe':'rack',17));}
  for(const section of view.querySelectorAll('.cbi-section')){const h=section.querySelector(':scope > h3');if(h)h.prepend(icon('guard',18));}
  return;
 }
 if(path==='status/channel_analysis'){
  const net=await Lc.require('network'),radios=await net.getWifiDevices();if(!radios.length)summary.append(box('wifi',t('No wireless radios','Нет радиомодулей'),E('span','wg-muted',t('Channel measurements require an active radio.','Для измерения загрузки каналов нужен активный радиомодуль.'))));return;
 }
 if(path==='system/mounts'||path==='system/leds'||path==='system/attendedsysupgrade/configuration'||page==='channel_analysis'){
  view.querySelectorAll('h3').forEach(n=>n.prepend(icon(page==='channel_analysis'?'wifi':'rack')));return;
 }
 if(page==='processes'||page==='startup'){if(table)processes(table,page==='startup');return;}
 if(page==='syslog'||page==='dmesg'){const src=view.querySelector('textarea');if(src)logPanel(src);return;}
 if(path==='network/network'){
  const net=await Lc.require('network');await networkCards(null,net);
  const links=(await net.getDevices()).filter(d=>d.getType()==='ethernet');
  if(links.length){
   const b=box('port',t('Ethernet ports','Порты Ethernet'));b.classList.add('ux-ports');
   for(const d of links)b.append(line(d.getName(),d.getCarrier()?d.getSpeed()?d.getSpeed()+t(' Mbit/s',' Мбит/с'):t('Up','Подключён'):t('Down','Отключён')));
   summary.firstChild.append(b);
  }return;
 }
 if(page==='wireless')return wireless(await config('wireless'));
 if(page==='zones')return;
 if(page==='podkop')return podkop(await config('podkop'));
 if(page==='package-manager')return packages();
 if(page==='dhcp'||page==='dns'){
  const u=await config('dhcp'),pools=u.sections('dhcp','dhcp').filter(x=>x.interface&&x.ignore!=='1'),dns=u.sections('dhcp','dnsmasq')[0];
  if(page==='dhcp'){
   content().classList.add('ux-aside');
   const grid=tiles();const poolsMap=[];for(const p of pools){const card=box('net',t('Pool','Пул')+' · '+p.interface.toUpperCase(),line(t('Offset','Смещение'),p.start),line(t('Address limit','Количество адресов'),p.limit),line(t('Lease time','Время аренды'),p.leasetime));grid.append(card);poolsMap.push([p,card]);}
   if(!pools.length)grid.append(item('net',t('Active pools','Активные пулы'),0));
   const b=box('devices',t('Leases','Аренды'),line(t('Static','Статические'),u.sections('dhcp','host').length));grid.append(b);summary.append(grid);
   const rpc=await Lc.require('rpc'),data=await rpc.declare({object:'luci-rpc',method:'getDHCPLeases'})();
   if(Array.isArray(data.dhcp_leases)){
    const net=await Lc.require('network');
    const num=ip=>{const a=String(ip).split('.').map(Number);return a.length===4&&a.every(v=>Number.isInteger(v)&&v>=0&&v<256)?a.reduce((n,v)=>n*256+v,0):NaN;};
    const ip=n=>[24,16,8,0].map(k=>(n>>>k)&255).join('.');
    for(const [pool,card] of poolsMap){
     const n=await net.getNetwork(pool.interface),addr=num(n?.getIPAddr()),mask=num(n?.getNetmask()),start=Number(pool.start),limit=Number(pool.limit);
     if(![addr,mask,start,limit].every(Number.isFinite)||limit<1||start<0||start+limit>4294967296-mask)continue;
     const a=((addr&mask)>>>0)+start,b=a+limit-1,occupied=new Set(data.dhcp_leases.filter(o=>o.expires===false||o.expires>0).map(o=>num(o.ipaddr)).filter(v=>v>=a&&v<=b)).size;
     const bar=E('div','du-pool-meter');
     for(let i=0;i<32;i++)bar.append(E('i',i<Math.ceil(32*occupied/limit)?'used':''));
     card.append(E('div','du-pool-total',E('b','',occupied+' / '+limit),E('span','',Math.round(occupied/limit*100)+'%')),bar,E('small','wg-muted',ip(a)+' – '+ip(b)));
    }
   }
   for(const [k,l] of [['dhcp_leases','IPv4'],['dhcp6_leases','IPv6']])if(Array.isArray(data[k]))b.append(line(l,data[k].filter(o=>o.expires===false||o.expires>0).length));
  }else if(dns)summary.append(tiles(item('globe',t('Local domain','Локальный домен'),dns.domain||'—'),item('ram',t('Cache size','Размер кэша'),dns.cachesize??t('Default','По умолчанию')),item('net',t('DNS records','Записи DNS'),u.sections('dhcp','domain').length)));
  const shortcuts=E('div','du-admin-links du-dns-nav');
  for(const [dest,title,k] of [['network/dhcp','DHCP','net'],['network/dns','DNS','globe'],['services/unified-adguardhome','AdGuard Home','guard'],['services/podkop','Podkop','pod']]){
   const src=link(dest);if(!src||path===dest)continue;
   const a=E('a','',icon(k),title,icon('chev',15));a.href=src.href;shortcuts.append(a);
  }
  if(shortcuts.children.length)summary.append(shortcuts);
  return;
 }
 if(path==='network/routes'){
  const u=await config('network');summary.append(tiles(...[['route','IPv4'],['route6','IPv6'],['rule',t('Rules','Правила')+' IPv4'],['rule6',t('Rules','Правила')+' IPv6']].map(([k,l])=>item('net',l,u.sections('network',k).length))));
  const net=await Lc.require('network'),ns=await net.getNetworks(),lan=ns.find(n=>n.getName()==='lan'),wan=ns.find(n=>n.getName()==='wan'&&n.isUp())||ns.find(n=>n.getGatewayAddr()&&n.isUp());
  const hop=(i,a,b)=>E('div','ux-hop',icon(i,20),E('div','',E('b','',a),E('small','',b||'—')));
  const strip=E('section','du-box ux-route',hop('net','LAN',lan?.getIPAddr()),E('i',''),hop('router',document.title.split(' | ')[0],t('Router','Маршрутизатор')),E('i',''),hop('globe',wan?.getName().toUpperCase()||t('No upstream','Нет внешнего маршрута'),wan?.getGatewayAddr()||wan?.getIPAddr()));
  const dest=link('status/routes');if(dest){const a=E('a','du-link',t('Route table','Таблица маршрутов'),icon('chev',16));a.href=dest.href;strip.append(a);}
  summary.prepend(strip);
  const routes=ns.flatMap(n=>(n._ubus?.('route')||[]).filter(r=>r.target!=null&&r.mask!=null).map(r=>[n.getName(),r.target+'/'+r.mask,r.nexthop||'—',r.metric??'—']));
  if(routes.length){const table=E('table','du-routes',E('thead','',E('tr','',...[t('Interface','Интерфейс'),t('Destination','Назначение'),t('Gateway','Шлюз'),t('Metric','Метрика')].map(h=>E('th','',h)))),E('tbody','',...routes.slice(0,8).map(r=>E('tr','',...r.map(v=>E('td','',v))))));
   summary.append(box('net',t('Interface routes','Маршруты интерфейсов')+' · '+routes.length,E('div','du-route-table',table)));}
  return;
 }
 if(['system','flash','reboot','overview'].includes(page)){
  const rpc=await Lc.require('rpc'),board=await rpc.declare({object:'system',method:'board'})();
  if(path==='system/system'||path==='system/flash'){
   content().classList.add('ux-aside');
   const device=box('router',t('Device','Устройство'),line(t('Hostname','Имя хоста'),board.hostname),line(t('Platform','Платформа'),board.release?.target),line('OpenWrt',board.release?.version),line('Linux',board.kernel));summary.append(device);
   const info=await rpc.declare({object:'system',method:'info'})();
   if(path==='system/system'){
    const clock=E('strong','ux-clock'),card=box('time',t('Router time','Время на устройстве'),clock);summary.prepend(card);
    const start=Date.now();const tick=()=>{if(Number.isFinite(info.localtime))clock.textContent=new Date(info.localtime*1000+Date.now()-start).toISOString().slice(11,19);else clock.textContent='—';};
    tick();const id=setInterval(()=>{if(!card.isConnected)clearInterval(id);else if(!document.hidden)tick();},1000);
    card.append(line(t('Uptime','Время работы'),Number.isFinite(info.uptime)?Math.floor(info.uptime/3600)+t(' h ',' ч ')+Math.floor(info.uptime/60%60)+t(' m',' мин'):'—'));
   }else{const fs=info.root||{};summary.append(box('rack',t('Storage','Хранилище'),line(t('Free on /','Свободно на /'),bytes((fs.total-fs.used)*1024)),line(t('Free on /tmp','Свободно в /tmp'),bytes(((info.tmp||{}).total-(info.tmp||{}).used)*1024))));}
   return;
  }
  summary.append(tiles(item('router',t('Device','Устройство'),board.hostname,board.model),item('chip',t('Platform','Платформа'),board.release?.target,board.system),item('rack','OpenWrt',board.release?.version,'Linux '+board.kernel)));return;
 }
 if(path.startsWith('network/firewall/')){
  rulesTable();
  const u=await config('firewall');summary.append(tiles(...[['zone',t('Zones','Зоны')],['rule',t('Rules','Правила')],['redirect',t('Forwards','Перенаправления')],['ipset','IP sets']].map(([k,l])=>item('guard',l,u.sections('firewall',k).length))));return;
 }

}
if(path==='status/realtime/wireless'){
 const check=async()=>{const net=await Lc.require('network'),radios=await net.getWifiDevices();if(!radios.length){const empty=box('wifi',t('No wireless radios','Нет радиомодулей'),E('span','wg-muted',t('Wireless statistics require a physical or emulated radio.','Статистика появится, когда OpenWrt обнаружит радиомодуль.')));view.append(empty);}};
 const ob=new MutationObserver(()=>{if(view.querySelector('#map')){ob.disconnect();check().catch(()=>{});}});ob.observe(view,{subtree:true,childList:true});
}
if(page==='zones'||path==='network/firewall'){
 let pending=false,ready=false;
 const sync=async()=>{
  const target=view.querySelector('#cbi-firewall-zone, #cbi-firewall [id$="-zone"]')||view.querySelector('#cbi-firewall [id$=".input"]');
  if(!target||pending)return;
  const panel=target.closest('.cbi-section')||target.closest('[id$="-zone"]');
  if(!panel||!panel.parentElement)return;
  if(ready){if(!summary.isConnected||summary.nextElementSibling!==panel)panel.before(summary);return;}
  pending=true;
  try{
   const u=await config('firewall');
   summary.replaceChildren();zones(u);ready=true;
   if(panel.isConnected)panel.before(summary);else requestAnimationFrame(sync);
  }catch(e){console.warn('Zone summary unavailable');}finally{pending=false}
 };
 new MutationObserver(sync).observe(view,{childList:true,subtree:true});sync();
}else if(path!=='status/overview'&&!path.startsWith('status/realtime/')){
 const begin=()=>{if(!view.querySelector('.cbi-section,table,.cbi-map,textarea,.diag-action,form,h2'))return;obs.disconnect();enhance().catch(e=>console.warn('Page summary unavailable'));};
 const obs=new MutationObserver(begin);obs.observe(view,{childList:true,subtree:true});begin();
}
})();

/* RC5: keep LuCI's selection, validation and serialization authoritative. */
(async()=>{
 const view=document.getElementById('view');
 if(!view||!['dns','dhcp'].includes(document.body.dataset.du))return;
 const dom=await L.require('dom'),ru=document.documentElement.lang.startsWith('ru');
 const lists=new WeakMap();
 function sync(sb){
  if(sb.hasAttribute('open')||!view.contains(sb))return;
  const widget=dom.findClassInstance(sb);
  if(!widget?.toggleItem||!widget.options?.multiple)return;
  const ul=sb.querySelector(':scope > ul:not(.preview)');
  if(!ul)return;
  let list=lists.get(sb);
  if(!list){
   list=document.createElement('div');list.className='du-picks';lists.set(sb,list);
   sb.dataset.prompt=ru?'Выберите…':'Choose…';
   if(/\.(cache_rr|filter_rr)$/.test(sb.id))for(const el of [list,sb])el.style.setProperty('--pick-width','220px');
   sb.classList.add('du-picker');
  }
  if(sb.previousElementSibling!==list)sb.before(list);
  const items=[...ul.querySelectorAll(':scope > li[selected]:not([placeholder])')];
  for(const row of [...list.children])if(!items.includes(row.item))row.remove();
  for(const li of items){
   let row=[...list.children].find(r=>r.item===li);
   const name=li.querySelector('label')?.textContent.trim().replace(/\s+/g,' ')||li.dataset.value||li.textContent.trim();
   if(!row){
    row=document.createElement('div');row.className='du-pick';row.item=li;
    const label=document.createElement('span'),x=document.createElement('button');
    label.textContent=name;x.type='button';x.textContent='×';x.setAttribute('aria-label',(ru?'Убрать ':'Remove ')+name);
    x.onclick=ev=>{
     ev.preventDefault();ev.stopPropagation();
     if(!li.hasAttribute('selected')||!sb.contains(li)||sb.hasAttribute('disabled')||widget.options.readonly)return;
     const next=row.nextElementSibling||row.previousElementSibling;
     widget.toggleItem(sb,li,false);sync(sb);
     (next?.querySelector('button:not(:disabled)')||sb).focus({preventScroll:true});
    };
    row.append(label,x);list.append(row);
   }
   const locked=!!(widget.options.readonly||sb.hasAttribute('disabled')||li.hasAttribute('unselectable')||(!widget.options.optional&&items.length===1));
   if(row.lastChild.disabled!==locked)row.lastChild.disabled=locked;
  }
 }
 let queued=false;
 function queue(){
  if(queued)return;queued=true;
  requestAnimationFrame(()=>{
   queued=false;
   for(const box of view.querySelectorAll('.du-picks'))if(!box.nextElementSibling?.classList.contains('du-picker'))box.remove();
   for(const sb of view.querySelectorAll('.cbi-value-field .cbi-dropdown[multiple]:not(.btn):not(.cbi-button)'))sync(sb);
  });
 }
 new MutationObserver(queue).observe(view,{subtree:true,childList:true,attributes:true,attributeFilter:['selected','open','disabled']});
 view.addEventListener('cbi-dropdown-change',queue);queue();
})().catch(()=>console.warn('DNS list unavailable'));

/* LuCI gives an unsized TextValue inline width:100%. Release it once so
   the browser can still set an inline pixel width after a manual resize. */
(()=>{
 if(document.body.dataset.du!=='system')return;
 const view=document.getElementById('view');
 if(!view)return;
 const align=()=>view.querySelectorAll('.cbi-value-field textarea').forEach(el=>{
  if(!el.matches('[id$=".notes"],[name$=".notes"]')&&!el.closest('[data-name="notes"],[id$=".notes"]'))return;
  if(el.style.width==='100%')el.style.removeProperty('width');
  el.classList.add('du-notes');
 });
 new MutationObserver(align).observe(view,{childList:true,subtree:true});align();
})();
