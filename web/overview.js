/* Dark UI Overview: read-only, browser-side, uses LuCI's authenticated APIs. */
(() => {
 'use strict';
 const Lc=window.L;
 if(!Lc || Lc.env?.dispatchpath?.join('/')!=='admin/status/overview') return;
 const ru=document.documentElement.lang.startsWith('ru'), t=(en,ruText)=>ru?ruText:en;
 const c=(tag,cls,...kids)=>{const n=document.createElement(tag);if(cls)n.className=cls;for(const k of kids.flat()){if(k==null)continue;n.append(k instanceof Node?k:document.createTextNode(String(k)));}return n;};
 const stat=(label)=>{const value=c('strong','wg-value','—');return [c('div','wg-stat',c('span','wg-muted',label),value),value];};
 const set=(el,v)=>{el.textContent=v??'—';};
 const pill=(text,ok)=>c('span','wg-pill '+(ok?'good':''),text);
 const mb=(n)=>Number.isFinite(n)?(n/1048576).toFixed(1)+' MiB':'—';
 const pct=(n,total)=>Number.isFinite(n)&&Number.isFinite(total)&&total>0?Math.max(0,Math.min(100,n/total*100)):null;
 const duration=(s)=>Number.isFinite(s)?Math.floor(s/86400) +t('d ',' д ')+Math.floor(s/3600%24)+t('h ',' ч ')+Math.floor(s/60%60)+t('m',' мин'):'—';
 const safe=p=>Promise.resolve(p).catch(()=>null);
 const view=document.getElementById('view');
 if(!view) return;
 const title=c('div','wg-dash-head',c('div','',c('h2','',t('Network overview','Обзор сети')),c('span','wg-muted','')));
 const stamp=c('span','wg-stamp',t('Collecting data…','Получение данных…'));const toggle=c('button','du-pause');toggle.type='button';
 let paused=false;
 function updateToggle(){
  toggle.title=paused?t('Resume overview','Продолжить обновление обзора'):t('Pause overview','Приостановить обновление обзора');
  toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-pressed',String(paused));
  toggle.replaceChildren(window.DarkUI?.icon(paused?'play':'pause',16)||(paused?'▶':'Ⅱ'));
 }
 updateToggle();title.append(c('div','wg-spread',stamp,toggle));
 const dash=c('div','wg-dashboard',title);
 const grid=c('div','wg-dash-grid');dash.append(grid);
 const card=(cls,heading,sub)=>{const sec=c('section','wg-card '+cls,c('div','wg-card-head',c('h3','',heading),sub?c('span','wg-muted',sub):null));grid.append(sec);return sec;};
 const hero=card('wg-hero','');hero.firstChild.remove();
 const model=c('h3','wg-model','—'), firmware=c('p','wg-muted','—'), state=pill(t('Collecting…','Загрузка…'),false);
 const heroBody=c('div','wg-hero-body',c('div','',c('div','ux-device-name',model,state),firmware));
 const svgNode=tag=>document.createElementNS('http://www.w3.org/2000/svg',tag);
 const graphic=svgNode('svg'),image=svgNode('image'),lights=svgNode('g');
 graphic.setAttribute('class','wg-router');graphic.setAttribute('viewBox','0 0 400 240');graphic.setAttribute('aria-hidden','true');
 image.setAttribute('width','400');image.setAttribute('height','240');graphic.append(image,lights);
 const art=()=>{const url='/luci-static/dark-ui/router'+(document.documentElement.dataset.duMode==='light'?'-light':'')+'.svg?v=rc14';if(image.getAttribute('href')!==url)image.setAttribute('href',url)};
 art();window.addEventListener('dark-ui-mode',art);heroBody.append(graphic);hero.append(heroBody);
 const [ip,ipV]=stat(t('LAN address','Адрес LAN')), [up,upV]=stat(t('Uptime','Время работы')), [wan,wanV]=stat(t('Upstream IPv4','Внешний IPv4')), [gw,gwV]=stat(t('Gateway','Шлюз'));
 heroBody.firstChild.append(c('div','wg-hero-stats',ip,up,wan,gw));
 const sys=card('wg-resources',t('System','Система'));
 const more=c('button','du-link',t('Details','Подробнее'));more.type='button';
 more.onclick=()=>{details.open=true;details.scrollIntoView({block:'start'});};sys.firstChild.append(more);
 const gauge=(label,color)=>{const v=c('strong','','—'), fill=c('span','');fill.style.background=color;const row=c('div','wg-gauge',c('div','wg-spread',c('span','',label),v),c('div','wg-meter',fill));sys.append(row);return (n,s)=>{set(v,s);fill.style.width=(n??0)+'%';};};
 const memory=gauge(t('Memory','Память'),'var(--du-rx)'),storage=gauge(t('Storage','Хранилище'),'var(--du-tx)');const [loadRow,loadValue]=stat(t('Load average (1 min)','Нагрузка (1 мин)'));loadRow.classList.add('wg-load');sys.append(loadRow);const load=(_n,s)=>set(loadValue,s);
 const hardware=c('div','wg-muted wg-hardware','—');sys.append(hardware);
 const traffic=card('wg-traffic',t('Interface traffic','Трафик интерфейса'),t('Session · 5 min','Сессия · 5 мин'));
 const intervals=c('div','ux-segments');let period=300;
 for(const n of [60,180,300]){const opt=c('button','',n/60+t('m',' м'));opt.type='button';opt.setAttribute('aria-pressed',String(period===n));opt.onclick=()=>{longRange.value='';period=n;for(const b of intervals.children)b.setAttribute('aria-pressed',String(b===opt));hover=null;draw();};intervals.append(opt);}
 const longRange=c('select','du-period');longRange.setAttribute('aria-label',t('History','История'));
 longRange.append(new Option(t('History','История'),''));window.DUTimeline?.options(longRange);
 longRange.onchange=()=>{period=+longRange.value||300;for(const b of intervals.children)b.setAttribute('aria-pressed',String(period===300&&b===intervals.lastElementChild));hover=null;draw();};
 const chooser=c('select','wg-if-select');chooser.setAttribute('aria-label',t('Traffic interface','Интерфейс трафика'));traffic.firstChild.lastChild.replaceWith(c('div','ux-controls',chooser,intervals,longRange));
 const [rx,rxV]=stat(t('Receive','Приём')), [tx,txV]=stat(t('Transmit','Передача'));rx.classList.add('wg-rx');tx.classList.add('wg-tx');traffic.append(c('div','wg-speed',rx,tx));
 if(window.DarkUI){
  for(const [el,key] of [[ip,'net'],[up,'time'],[wan,'globe'],[gw,'router'],[rx,'down'],[tx,'up']])el.firstChild.prepend(window.DarkUI.icon(key,15));
  [...sys.querySelectorAll('.wg-gauge .wg-spread>span')].forEach((el,i)=>el.prepend(window.DarkUI.icon(i?'rack':'ram',15)));
 }
 const chart=c('canvas','wg-traffic-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label',t('Measured interface traffic history','История измеренного трафика'));traffic.append(chart);
 const hint=c('div','wg-muted wg-chart-hint',t('Waiting for two samples','Ожидание двух измерений'));traffic.append(hint);
 const clients=card('wg-clients',t('DHCP clients','Клиенты DHCP'));
 const ring=c('div','wg-ring',c('span','wg-ring-bg'),c('div','wg-ring-center',c('strong','','—'),c('span','wg-muted',t('DHCP leases','Аренды DHCP'))));clients.append(ring);
 const leaseValue=ring.querySelector('strong'), clientNote=c('p','wg-muted',t('Active leases','Действующие аренды'));clients.append(clientNote);
 const [v4,v4V]=stat('IPv4'),[v6,v6V]=stat('IPv6');clients.append(c('div','wg-client-stats',v4,v6));
 const ports=card('wg-ports',t('Ethernet ports','Порты Ethernet'));const portList=c('div','wg-ports-grid');ports.append(portList);
 const quick=card('wg-quick',t('Network & services','Сеть и сервисы'));const radioLine=c('div','wg-quick-row',c('span','','Wi-Fi'),c('strong','','—'));quick.append(radioLine);
 const quickLinks=c('div','wg-quick-links');quick.append(quickLinks);
 const details=c('details','wg-native-details',c('summary','',t('Full LuCI status & diagnostics','Подробные штатные данные LuCI')));
 let previous=null,history=[],chosen='',busy=false,hover=null;
 function draw(){
  const long=period>300&&window.DUTimeline,aggregated=long&&DUTimeline.enabled;
  const points=aggregated?DUTimeline.series('overview:'+chosen,Date.now()/1000,period).map(p=>({time:p.time*1000,rx:p.v[0],tx:p.v[1]})):history.filter(p=>p.time>=history.at(-1).time-period*1000);
  const w=Math.max(1,chart.clientWidth),h=Math.max(1,chart.clientHeight),d=Math.min(devicePixelRatio||1,2);
  chart.width=Math.round(w*d);chart.height=Math.round(h*d);const x=chart.getContext('2d');x.scale(d,d);
  const left=60,right=w-12,top=20,bottom=h-20;
  const peak=Math.max(0,...points.flatMap(p=>[p.rx,p.tx])), scale=peak<1?1000:1;
  const max=Math.max(.001,peak===0?.001:Math.ceil(peak/(10**Math.floor(Math.log10(peak))))*10**Math.floor(Math.log10(peak)));
  const unit=scale===1000?t('kbit/s','кбит/с'):t('Mbit/s','Мбит/с');
  const theme=getComputedStyle(document.documentElement);x.font='11px system-ui';x.fillStyle=theme.getPropertyValue('--wg-dim').trim()||'#a2abbc';x.strokeStyle=theme.getPropertyValue('--wg-edge').trim()||'#303743';x.fillText(unit,4,9);
  for(let i=0;i<4;i++){const y=top+(bottom-top)*i/3;x.beginPath();x.moveTo(left,y);x.lineTo(right,y);x.stroke();x.fillText((max*scale*(1-i/3)).toFixed(1),5,y+4);}
  if(long)set(hint,DUTimeline.note()+' · '+points.length+t(' points',' точек'));
  if(points.length<(aggregated?1:2)){x.fillText(t('Waiting for measurements','Ожидание измерений'),left,top+24);return;}
  const end=points.at(-1).time,span=Math.max(5000,Math.min(period*1000,end-points[0].time)),start=end-span;
  const groups=[];
  for(const p of points){if(!groups.length||p.time-groups.at(-1).at(-1).time>(aggregated?480000:12000))groups.push([]);groups.at(-1).push(p);}
  const xOf=p=>left+(p.time-start)/span*(right-left);
  ['rx','tx'].forEach((key,i)=>{
   const color=theme.getPropertyValue(i?'--du-tx':'--du-rx').trim()||(i?'#aa91ff':'#3ee2c1');
   for(const g of groups){
    x.beginPath();x.strokeStyle=color;x.lineWidth=2;
    g.forEach((p,j)=>{const xx=xOf(p),yy=bottom-(p[key]/max)*(bottom-top);j?x.lineTo(xx,yy):x.moveTo(xx,yy);});
    if(g.length===1){x.fillStyle=color;x.arc(xOf(g[0]),bottom-g[0][key]/max*(bottom-top),2.5,0,Math.PI*2);x.fill();continue;}
    x.stroke();const f=x.createLinearGradient(0,top,0,bottom);f.addColorStop(0,color+'59');f.addColorStop(1,color+'05');x.lineTo(xOf(g.at(-1)),bottom);x.lineTo(xOf(g[0]),bottom);x.closePath();x.fillStyle=f;x.fill();
   }
  });
  x.fillStyle=theme.getPropertyValue('--wg-dim').trim();const steps=w>560?4:2;
  for(let i=0;i<=steps;i++){const tm=start+i*span/steps;const label=window.DUTimeline?.stampText(tm,period)||new Date(tm).toTimeString().slice(0,8);x.fillText(label,Math.max(0,Math.min(left+i*(right-left)/steps-23,w-x.measureText(label).width-1)),h-4);}
  if(long&&hover==null)return;
  if(hover!=null&&points.length){const target=start+Math.max(0,Math.min(1,hover)) * span;const p=points.reduce((a,b)=>Math.abs(a.time-target)<=Math.abs(b.time-target)?a:b);if(Math.abs(target-p.time)>(aggregated?300000:12000)){set(hint,t('No sample','Нет замера'));return;}const xx=left+(p.time-start)/span*(right-left);x.strokeStyle=theme.getPropertyValue('--wg-dim').trim()||'#a2abbc';x.lineWidth=1;x.beginPath();x.moveTo(xx,top);x.lineTo(xx,bottom);x.stroke();set(hint,new Date(p.time).toLocaleTimeString(ru?'ru-RU':undefined)+' · ↓ '+speed(p.rx)+' · ↑ '+speed(p.tx));}else if(points.length){const a=points.map(p=>p.rx),b=points.map(p=>p.tx);set(hint,t('Average','Среднее')+' ↓ '+speed(a.reduce((x,y)=>x+y,0)/a.length)+' · ↑ '+speed(b.reduce((x,y)=>x+y,0)/b.length)+' | '+t('Peak','Пик')+' ↓ '+speed(Math.max(...a))+' · ↑ '+speed(Math.max(...b)));}
 }
 function resetTraffic(){previous=null;history=[];set(rxV,'—');set(txV,'—');set(hint,t('Waiting for two samples','Ожидание двух измерений'));draw();}
 chart.addEventListener('pointermove',e=>{const r=chart.getBoundingClientRect();hover=(e.clientX-r.left-60)/(r.width-72);draw();});
 chart.addEventListener('pointerleave',()=>{hover=null;draw();});
 chooser.addEventListener('change',()=>{chosen=chooser.value;resetTraffic();});
 function speed(n){return n<1?(n*1000).toFixed(1)+t(' kbit/s',' кбит/с'):n.toFixed(2)+t(' Mbit/s',' Мбит/с');}
 function sample(dev){
  if(!dev){resetTraffic();return;}
  const now=Date.now(),a=Number(dev.getRXBytes()),b=Number(dev.getTXBytes());
  if(!Number.isFinite(a)||!Number.isFinite(b)){resetTraffic();return;}
  if(previous&&now>previous.time&&now-previous.time<12000&&a>=previous.a&&b>=previous.b){const seconds=(now-previous.time)/1000,p={time:now,rx:(a-previous.a)*8/seconds/1e6,tx:(b-previous.b)*8/seconds/1e6};window.DUTimeline?.record('overview:'+chosen,p.time/1000,[p.rx,p.tx]);history.push(p);history=history.filter(p=>now-p.time<=300000).slice(-305);set(rxV,speed(p.rx));set(txV,speed(p.tx));set(hint,t('Peak: ','Пик: ')+speed(Math.max(...history.flatMap(p=>[p.rx,p.tx]))));}else if(previous){resetTraffic();}
  previous={time:now,a,b};draw();
 }
 let lastPorts=new Map();
 // Use the physical port inventory from LuCI's Port status, once per page.
 async function portNames(rpc){
  const names=new Set();
  const add=n=>{if(typeof n==='string'&&n)names.add(n);};
  try{
   const ports=await rpc.declare({object:'luci',method:'getBuiltinEthernetPorts',expect:{result:[]}})();
   if(Array.isArray(ports))ports.forEach(p=>add(p?.device));
  }catch{}
  const hasRPC=names.size>0;
  try{
   const fs=await Lc.require('fs');
   const board=JSON.parse(await fs.read('/etc/board.json'));
   for(const role of ['lan','wan']){
    const entry=board.network?.[role];
    if(Array.isArray(entry?.ports))entry.ports.forEach(add);
    // With an RPC inventory, avoid adding legacy VLAN/bridge aliases as physical ports.
    else if(!hasRPC||/^(?:eth|lan|wan)[0-9]*$/i.test(entry?.device??''))add(entry?.device);
   }
  }catch{}
  return [...names];
 }
 function physicalPorts(ds,names,net){
  const devices=new Map();
  for(const d of Array.isArray(ds)?ds:[]){
   const name=d?.getName?.();
   if(name)devices.set(name,d);
  }
  const result=[];
  if(names.length){
   for(const name of names){
    try{
     const dev=devices.get(name)??net.instantiateDevice?.(name);
     if(dev)result.push(dev);
    }catch{}
   }
  }
  if(!result.length)for(const d of devices.values()){
   if(['ethernet','switch'].includes(d.getType()))result.push(d);
  }
  return result.sort((a,b)=>a.getName().localeCompare(b.getName(),'en',{numeric:true}));
 }
 function renderPorts(ds,names,net){
  const eth=physicalPorts(ds,names,net);
  const next=new Map(),now=Date.now(),cards=[],leds=[];
  const pitch=Math.min(11,110/Math.max(1,eth.length-1));
  eth.forEach((d,i)=>{
   const name=d.getName(),up=!!d.getCarrier(),speed=Number(d.getSpeed?.()),prev=lastPorts.get(name);
   const rx=Number(d.getRXBytes?.()??NaN),tx=Number(d.getTXBytes?.()??NaN);
   const growing=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b>a;
   const busy=up&&prev&&now-prev.time<12000&&(growing(prev.rx,rx)||growing(prev.tx,tx));
   if(up)next.set(name,{rx,tx,time:now});
   const tile=c('div','wg-port',c('span','wg-port-icon',window.DarkUI?.icon('port',23)||'▦'),c('strong','',name),pill(up?t('Link up','Подключён'):t('Down','Отключён'),up),c('small','wg-muted',up&&Number.isFinite(speed)&&speed>0?speed+t(' Mbit/s',' Мбит/с'):'—'));
   const led=svgNode('circle'),x=112+i*pitch;
   led.setAttribute('cx',x);led.setAttribute('cy',165+(x-112)*.22);led.setAttribute('r',Math.min(2.5,pitch*.38));
   tile.dataset.link=led.dataset.link=busy?'busy':up?'up':'down';
   if(busy){
    const delta=(a,b)=>growing(a,b)?b-a:0;
    const rate=(delta(prev.rx,rx)+delta(prev.tx,tx))*1000/Math.max(1,now-prev.time);
    const period=rate>=1250000?1080:rate>=125000?1450:rate>=12500?1900:rate>=1250?2450:3300;
    const offset=-Math.round((i*379+now)%period);
    for(const node of [led,tile]){
     node.style.setProperty('--led-period',period+'ms');
     node.style.setProperty('--led-phase',offset+'ms');
    }
   }
   cards.push(tile);leds.push(led);
  });
  lastPorts=next;lights.replaceChildren(...leds);
  portList.replaceChildren(...(cards.length?cards:[c('span','wg-muted',Array.isArray(ds)?t('No Ethernet ports reported','Нет сведений о портах Ethernet'):'—')]));
 }
 async function start(){
  const [rpc,net,poll]=await Promise.all([Lc.require('rpc'),Lc.require('network'),Lc.require('poll')]);
  const board=rpc.declare({object:'system',method:'board'}),info=rpc.declare({object:'system',method:'info'}),leases=rpc.declare({object:'luci-rpc',method:'getDHCPLeases'});
  const [bd,inventory]=await Promise.all([safe(board()),portNames(rpc)]);
  const stats=rpc.declare({object:'luci',method:'getRealtimeStats',params:['mode','device'],expect:{result:[]}});
  // Seed the graph only with continuous, recent measurements from the selected device.
  async function seed(dev,first){
   if(!dev?.getName()||!first)return;
   const rows=await safe(stats('interface',dev.getName()));
   if(previous!==first||!Array.isArray(rows)||rows.length<3||paused)return;
   const age=first.time-rows.at(-1)[0]*1000;
   if(age>9500||age< -1000)return;
   const points=[];
   for(let i=rows.length-1;i>0;i--){
    const a=rows[i],b=rows[i-1],dt=a[0]-b[0],rx=(a[1]-b[1])*8/1e6/dt,tx=(a[3]-b[3])*8/1e6/dt;
    if(!(dt>0&&dt<=9)||!Number.isFinite(rx+tx)||rx<0||tx<0||first.time-a[0]*1000>300000)break;
    points.push({time:a[0]*1000,rx,tx});
   }
   if(points.length>=2){history=points.reverse();if(window.DUTimeline?.enabled)for(const v of history)DUTimeline.record('overview:'+chosen,v.time/1000,[v.rx,v.tx]);const point=history.at(-1);set(rxV,speed(point.rx));set(txV,speed(point.tx));draw();}
  }
  if(bd){set(model,bd.hostname||bd.model);set(firmware,[bd.model,bd.release?.description||bd.release?.version].filter(Boolean).join(' · '));set(hardware,[bd.system,bd.kernel?'Linux '+bd.kernel:null].filter(Boolean).join(' · '));}
  const tick=async()=>{
   if(busy||paused||document.hidden)return;busy=true;
   try{
    await safe(net.flushCache());
    const [s,ns,ds,ls,radios]=await Promise.all([safe(info()),safe(net.getNetworks()),safe(net.getDevices()),safe(leases()),safe(net.getWifiDevices())]);
    if(paused)return;
    if(s){state.textContent=t('Online','В сети');state.classList.add('good');set(upV,duration(s.uptime));const m=s.memory||{},avail=m.available??m.free;const used=Number.isFinite(m.total)&&Number.isFinite(avail)?m.total-avail:NaN;const p=pct(used,m.total);memory(p,p===null?'—':Math.round(p)+'% · '+mb(used)+' / '+mb(m.total));const r=s.root||{},q=pct(r.used,r.total);storage(q,q===null?'—':Math.round(q)+'% · '+mb(r.used*1024)+' / '+mb(r.total*1024));const l=Array.isArray(s.load)?s.load[0]/65536:NaN;load(null,Number.isFinite(l)?l.toFixed(2):'—');}
    else {state.textContent=t('Unavailable','Нет данных');state.classList.remove('good');memory(null,'—');storage(null,'—');load(null,'—');set(upV,'—');}
    if(Array.isArray(ns)){
     const lan=ns.find(n=>n.getName()==='lan')||ns.find(n=>n.getIPAddr()===location.hostname), upstream=ns.find(n=>n.getName()==='wan'&&n.isUp())||ns.find(n=>n.getGatewayAddr()&&n.isUp());set(ipV,lan?.getIPAddr());set(wanV,upstream&&upstream.getName()!=='lan'?upstream.getIPAddr():t('No WAN','Нет WAN'));set(gwV,upstream?.getGatewayAddr()||lan?.getGatewayAddr());
     const interfaces=ns.filter(n=>n.getName()!=='loopback'&&n.getL3Device());const names=interfaces.map(n=>n.getName());
     if(!names.includes(chosen)){chosen=names.includes('wan')?'wan':names.includes('lan')?'lan':names[0]||'';resetTraffic();}
     if([...chooser.options].map(o=>o.value).join('|')!==names.join('|')){chooser.replaceChildren(...names.map(name=>{const o=c('option','',name.toUpperCase());o.value=name;return o;}));}
     chooser.value=chosen;const dev=interfaces.find(n=>n.getName()===chosen)?.getL3Device(),fresh=!previous;
     sample(dev);if(fresh&&dev)seed(dev,previous).catch(()=>{});
    }else{set(ipV,'—');set(wanV,'—');set(gwV,'—');resetTraffic();}
    if(ls&&(Array.isArray(ls.dhcp_leases)||Array.isArray(ls.dhcp6_leases))){const n=(ls.dhcp_leases||[]).filter(l=>l.expires===false||l.expires>0).length,m=(ls.dhcp6_leases||[]).filter(l=>l.expires===false||l.expires>0).length;set(leaseValue,n+m);set(v4V,n);set(v6V,m);ring.style.setProperty('--arc',n+m?Math.round(n/(n+m)*100)+'%':'0%');ring.classList.toggle('has-leases',n+m>0);}else{set(leaseValue,'—');set(v4V,'—');set(v6V,'—');ring.classList.remove('has-leases');}
    renderPorts(ds,inventory,net);
    set(radioLine.lastChild,Array.isArray(radios)?(radios.length?radios.filter(r=>r.isUp()).length+' / '+radios.length:t('No radios','Нет радиомодулей')):'—');
    set(stamp,s?t('Updated ','Обновлено ')+new Date().toLocaleTimeString(ru?'ru-RU':undefined):t('System data unavailable','Данные недоступны'));
   }catch(e){set(stamp,t('Update failed; see full status','Ошибка обновления; см. подробности'));}finally{busy=false;}
  };
  toggle.onclick=()=>{paused=!paused;lastPorts.clear();
   dash.querySelectorAll('[data-link="busy"]').forEach(n=>n.dataset.link='up');updateToggle();chooser.disabled=paused;if(paused)set(stamp,t('Paused','На паузе'));else tick();};
  await tick();
  // Only install the dashboard after the initial read attempt; native view remains available.
  window.DarkUI?.clients(clients,leases);const h=view.previousElementSibling;if(h?.tagName==='H2')h.style.display='none';
  view.before(dash,details);details.append(view);window.duArrange?.();
  const legacy=details.parentElement.querySelector(':scope > .includes');if(legacy)details.append(legacy);
  const allowed=[['/admin/network/network',t('Interfaces','Интерфейсы')],['/admin/network/wireless','Wi-Fi'],['/admin/network/firewall',t('Firewall','Межсетевой экран')],['/admin/services/podkop','Podkop'],['/admin/services/unified-adguardhome','AdGuard Home'],['/admin/status/logs',t('System log','Системный журнал')]];
  function links(){quickLinks.replaceChildren();for(const [path,label] of allowed){const source=[...document.querySelectorAll('#topmenu a')].find(a=>a.pathname.endsWith(path));if(source){const a=c('a','wg-shortcut',window.DarkUI?.icon(({'network':'net','wireless':'wifi','firewall':'guard','unified-adguardhome':'guard','podkop':'pod','logs':'log'})[path.split('/').pop()],17),label,window.DarkUI?.icon('chev',15)||' →');a.href=source.href;quickLinks.append(a);}}}
  links();const top=document.getElementById('topmenu');if(top)new MutationObserver(links).observe(top,{childList:true,subtree:true});
  draw();window.addEventListener('dark-ui-mode',draw);window.addEventListener('resize',draw,{passive:true});poll.add(tick,5);
 }
 start().catch(()=>{}); // In case of API/loader failure, leave original LuCI status intact.
})();
