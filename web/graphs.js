/* Enhances native realtime pages using the same read-only LuCI RPC.
   Actual timestamped samples only; optional browser history, no additional daemon. */
(() => {
 'use strict';
 const Lc=window.L,path=Lc?.env?.dispatchpath?.join('/')||'';
 const mode=path.match(/^admin\/status\/realtime\/(load|bandwidth|connections)$/)?.[1];
 if(!mode)return;
 const t=(a,b)=>document.documentElement.lang.startsWith('ru')?b:a;
 const E=(tag,cls,...kids)=>{const n=document.createElement(tag);if(cls)n.className=cls;for(const k of kids.flat())if(k!=null)n.append(k instanceof Node?k:document.createTextNode(String(k)));return n;};
 const type=mode==='bandwidth'?'interface':mode==='connections'?'conntrack':'load';
 const labels=mode==='bandwidth'?[t('Receive','Приём'),t('Transmit','Передача')]:mode==='load'?[t('1 minute','1 минута'),t('5 minutes','5 минут'),t('15 minutes','15 минут')]:['UDP','TCP',t('Other','Прочие')];
 const palette=()=>{const c=getComputedStyle(document.documentElement);return ['--du-rx','--du-tx','--du-blue'].map((k,i)=>c.getPropertyValue(k).trim()||['#3ee2c1','#aa91ff','#80b6ff'][i]);};const colors=palette();
 const unit=mode==='bandwidth'?t('Interface traffic','Трафик интерфейса'):mode==='load'?t('Load average','Средняя нагрузка'):t('Connections','Соединения');
 const fmt=n=>!Number.isFinite(n)?'—':mode==='bandwidth'?(n<1?(n*1000).toFixed(1)+' '+t('kbit/s','кбит/с'):n.toFixed(2)+' '+t('Mbit/s','Мбит/с')):mode==='load'?n.toFixed(2):Math.round(n).toLocaleString();
 const map=()=>document.querySelector('#view #map');
 let observer;
 function init(){
  const m=map();if(!m||m.querySelector('.wg-realtime'))return;
  const native=mode==='bandwidth'?m.querySelector('[data-tab].cbi-section')?.parentElement:m.querySelector('.cbi-section');
  if(!native||native===m)return;
  // 25.12 puts both the SVG and live connection controls in the same section.
  const split=mode==='connections'&&native.querySelector('#connections');
  const controls=split&&native.querySelector(':scope > #settings-row');
  if(split&&(!controls||!native.querySelector('#lb_tcp_cur')))return;
  observer?.disconnect();
  const names=mode==='bandwidth'?[...native.querySelectorAll('.cbi-section[data-tab]')].map(e=>[e.dataset.tab,e.dataset.tabTitle||e.dataset.tab]):[];
  if(mode==='bandwidth'&&!names.length)return;
  const panel=E('section','wg-card wg-realtime');
  const status=E('span','wg-muted',t('Waiting for data','Ожидание данных'));
  const buttons=E('div','wg-graph-toolbar'), range=E('select','');
  range.setAttribute('aria-label',t('Time range','Интервал'));
  for(const n of [60,180,300]){const o=E('option','',n/60+' '+t('min','мин'));o.value=n;range.append(o);}range.value=300;window.DUTimeline?.options(range);
  const pause=E('button','cbi-button',t('Pause','Пауза'));pause.type='button';
  const dev=E('select','');dev.setAttribute('aria-label',t('Interface','Интерфейс'));
  for(const [name,label] of names){const o=E('option','',label);o.value=name;dev.append(o);}
  if(names.length)buttons.append(dev);
  buttons.append(range,pause);
  panel.append(E('div','wg-graph-header',E('div','',E('h3','',unit),status),buttons));
  const stats=E('div','wg-graph-stats');
  const values=labels.map((label,i)=>{
   const current=E('strong','','—'), average=E('b','','—'), peak=E('b','','—');
   const title=E('span','',label);title.style.color='var('+['--du-rx','--du-tx','--du-blue'][i]+')';
   stats.append(E('div','wg-graph-stat',title,current,E('div','wg-graph-sub',E('span','',t('Average','Среднее'),average),E('span','',t('Peak','Пик'),peak))));
   return [current,average,peak];
  });
  const canvas=E('canvas','wg-realtime-chart');canvas.tabIndex=0;canvas.setAttribute('aria-label',t('Time series; use arrow keys to inspect samples','График; стрелки для просмотра значений'));
  const summary=E('div','wg-graph-readout',t('Move over chart to inspect individual samples','Наведите на график для просмотра значений'));
  panel.append(stats,canvas,summary);
  const old=E('details','wg-native-details',E('summary','',t('Original LuCI graph and controls','Штатный график и элементы LuCI')));
  const tabs=mode==='bandwidth'&&native.previousElementSibling?.matches('ul.cbi-tabmenu')?native.previousElementSibling:null;
  (tabs||native).before(panel,old);if(tabs)old.append(tabs);
  if(split){
   const graph=E('div','cbi-section');
   while(native.firstChild&&native.firstChild!==controls)graph.append(native.firstChild);
   old.append(graph);
  }else old.append(native);
  old.addEventListener('toggle',()=>{if(old.open)window.dispatchEvent(new Event('resize'));});
  // Only the graph is folded; connection table and other native controls stay in place.
  let history=[],frozen=false,busy=false,hover=null,selected=dev.value,seq=0,stale=false;
  const archive=()=>Number(range.value)>300&&window.DUTimeline;
  const channel=()=>mode+':'+selected;
  const visible=()=>{const last=history.at(-1)?.time;
   if(archive()&&DUTimeline.enabled)return DUTimeline.series(channel(),last||Date.now()/1000,Number(range.value));return history.filter(p=>p.time>=last-Number(range.value));};
  function render(){
   colors.splice(0,3,...palette());const theme=getComputedStyle(document.documentElement);
   const data=visible(),w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),d=Math.min(devicePixelRatio||1,2);
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   const ctx=canvas.getContext('2d');ctx.scale(d,d);ctx.font='11px system-ui';ctx.fillStyle=theme.getPropertyValue('--wg-dim').trim()||'#a2abbc';ctx.strokeStyle=theme.getPropertyValue('--wg-edge').trim()||'#303743';
   const peak=Math.max(0,...data.flatMap(p=>p.v)), power=10**Math.floor(Math.log10(Math.max(peak,mode==='bandwidth'?.001:mode==='load'?.1:1))), ceiling=Math.max(mode==='connections'?4:power,Math.ceil(peak/power)*power);
   const left=64,right=w-15,top=25,bottom=h-28,last=data.at(-1)?.time||0,span=Number(range.value),start=last-span;
   if(right<=left)return;
   for(let i=0;i<5;i++){let y=top+(bottom-top)*i/4;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();const n=ceiling*(1-i/4);ctx.fillText(mode==='bandwidth'?(ceiling<1?(n*1000).toFixed(1):n.toFixed(2)):mode==='load'?n.toFixed(2):Math.round(n),4,y+4);}
   if(mode==='bandwidth')ctx.fillText(ceiling<1?t('kbit/s','кбит/с'):t('Mbit/s','Мбит/с'),4,10);
   const divisions=w<470?2:5;for(let i=0;i<=divisions;i++){const x=left+(right-left)*i/divisions;const n=Math.round(span*(1-i/divisions));ctx.fillText(archive()&&span>600?DUTimeline.stampText((last-n)*1000,+range.value):i===divisions?last?new Date(last*1000).toTimeString().slice(0,8):'—':'−'+(n>=60&&n%60===0?n/60+t('m','м'):n+t('s','с')),Math.min(x,right-48),h-7);}
   const xOf=p=>left+(p.time-start)/span*(right-left);
   const segments=[];
   for(const point of data){
    if(!segments.length||point.time-segments.at(-1).at(-1).time>(archive()&&DUTimeline.enabled?480:9))segments.push([]);
    segments.at(-1).push(point);
   }
   labels.forEach((_,i)=>{
    const a=data.map(p=>p.v[i]);values[i][0].textContent=fmt(a.at(-1));values[i][1].textContent=fmt(a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN);values[i][2].textContent=fmt(a.length?Math.max(...a):NaN);
    for(const segment of segments){
     ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.lineJoin='round';ctx.beginPath();
     segment.forEach((p,j)=>{const x=xOf(p),y=bottom-p.v[i]/ceiling*(bottom-top);j?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
     if(segment.length>1){
      const g=ctx.createLinearGradient(0,top,0,bottom);g.addColorStop(0,colors[i]+'46');g.addColorStop(1,colors[i]+'03');
      ctx.lineTo(xOf(segment.at(-1)),bottom);ctx.lineTo(xOf(segment[0]),bottom);ctx.closePath();ctx.fillStyle=g;ctx.fill();
     }else{
      ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(xOf(segment[0]),bottom-segment[0].v[i]/ceiling*(bottom-top),3,0,Math.PI*2);ctx.fill();
     }
    }
   });
   if(!data.length){ctx.fillStyle=theme.getPropertyValue('--wg-dim').trim()||'#a2abbc';ctx.fillText(t('Waiting for measurements…','Ожидание измерений…'),left+4,top+22);}
   if(hover!=null&&data.length){const p=data.reduce((a,b)=>Math.abs(a.time-hover)<=Math.abs(b.time-hover)?a:b);if(Math.abs(p.time-hover)>(archive()&&DUTimeline.enabled?300:9)){summary.textContent=t('No sample for this time','Для этого времени нет измерений');return;}const x=xOf(p);ctx.strokeStyle=theme.getPropertyValue('--wg-dim').trim()||'#a2abbc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();summary.textContent=new Date(p.time*1000).toLocaleTimeString(document.documentElement.lang.startsWith('ru')?'ru-RU':undefined)+' · '+labels.map((l,i)=>l+': '+fmt(p.v[i])).join('  ·  ');}
   else summary.textContent=(data.length>1?t('Data span: ','Данные за ')+Math.round(last-data[0].time)+t(' s · ',' с · '):'')+t('Samples: ','Измерений: ')+data.length+(segments.length>1?t(' · Gaps in data',' · Есть пропуски'):'')+' · '+t('Move over chart or use arrow keys','Наведите курсор или используйте стрелки');
   if(archive()&&hover==null)summary.textContent=DUTimeline.note()+' · '+data.length+t(' points',' точек');
   status.textContent=frozen?t('Paused','На паузе'):stale?t('Data unavailable — last samples retained','Нет новых данных — сохранены последние измерения'):data.length?t('Updated ','Обновлено ')+new Date(last*1000).toLocaleTimeString(document.documentElement.lang.startsWith('ru')?'ru-RU':undefined):t('Waiting for data','Ожидание данных');
  }
  canvas.addEventListener('pointermove',e=>{const data=visible();if(!data.length)return;const r=canvas.getBoundingClientRect();hover=data.at(-1).time-Number(range.value)*(1-Math.max(0,Math.min(1,(e.clientX-r.left-64)/(r.width-79))));render();});
  canvas.addEventListener('pointerleave',()=>{hover=null;render();});
  canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return;e.preventDefault();hover=e.key==='Escape'?null:Math.max(visible().at(0)?.time||0,Math.min(visible().at(-1)?.time||0,(hover??visible().at(-1)?.time??0)+(e.key==='ArrowLeft'?-1:1)*(archive()&&DUTimeline.enabled?300:3)));render();});
  range.onchange=()=>{hover=null;render();};
  pause.onclick=()=>{frozen=!frozen;pause.textContent=frozen?t('Resume','Продолжить'):t('Pause','Пауза');pause.setAttribute('aria-pressed',String(frozen));render();if(!frozen)tick();};
  dev.onchange=()=>{selected=dev.value;seq++;history=[];hover=null;render();tick();};
  const api=Lc.require('rpc').then(rpc=>rpc.declare({object:'luci',method:'getRealtimeStats',params:['mode','device'],expect:{result:[]}}));
  async function tick(){
   if(busy||frozen||document.hidden)return;busy=true;const id=seq;
   try{
    const call=await api,raw=await (mode==='bandwidth'?call(type,selected):call(type));
    if(id!==seq||frozen)return;
    const points=[];
    for(let i=0;i<raw.length;i++){
     const a=raw[i],b=raw[i-1],time=Number(a[0]);let v;
     if(!Number.isFinite(time)||time<=0)continue;
     if(mode==='bandwidth'){if(!b||a[0]-b[0]>9||a[0]<=b[0]||a[1]<b[1]||a[3]<b[3])continue;v=[1,3].map(k=>(a[k]-b[k])*8/((a[0]-b[0])*1e6));}
     else v=[1,2,3].map(k=>Number(a[k])/(mode==='load'?100:1));
     if(v.every(n=>Number.isFinite(n)&&n>=0))points.push({time,v});
    }
    stale=!points.length;
    if(points.length){if(window.DUTimeline?.enabled)for(const point of points)DUTimeline.record(channel(),point.time,point.v);
     const byTime=new Map(history.concat(points).map(p=>[p.time,p]));history=[...byTime.values()].sort((a,b)=>a.time-b.time);const end=history.at(-1).time;history=history.filter(p=>p.time>=end-300).slice(-305);}
   }catch{stale=true;}finally{busy=false;render();}
  }
  render();tick();Lc.require('poll').then(p=>p.add(tick,5));window.addEventListener('dark-ui-mode',render);window.addEventListener('resize',render,{passive:true});
 }
 observer=new MutationObserver(init);observer.observe(document.getElementById('view')||document.body,{childList:true,subtree:true});init();
})();
