'use strict';
'require view';
'require rpc';
'require poll';
'require uci';

const read = rpc.declare({object:'unified.agh', method:'snapshot', reject:true});
const ru = document.documentElement.lang.startsWith('ru');
const t = (en,rs) => ru ? rs : en;
const E8 = (tag,cls,...kids) => {
 const node=document.createElement(tag);
 node.className=cls;
 for(const v of kids.flat())if(v!=null)node.append(v instanceof Node?v:document.createTextNode(String(v)));
 return node;
};
const fmt = (n,k=0) => Number.isFinite(n) ? n.toLocaleString(ru?'ru':'en',{maximumFractionDigits:k}) : '—';
const txt = s=>String(s||'—').slice(0,255);
const icon = (k,n=18)=>window.DarkUI?.icon(k,n);
const time = v=>{const d=new Date(v);return isNaN(d.getTime())?'—':d.toLocaleTimeString(ru?'ru':'en',{hour12:false});};
const badge = (a,b,ok)=>E8('span','ag-badge '+(ok?'good':''),ok?a:b);
const row = (name,val)=>E8('div','ag-row',E8('span','',name),E8('strong','',val));
const translations={
 allowed:t('Allowed','Разрешён'),blocked:t('Blocked','Заблокирован'),local:t('Local answer','Локальный ответ'),error:t('DNS error','Ошибка DNS')
};
function decision(x){
 if(/^(Filtered|Blocked)/.test(x.reason))return 'blocked';
 if(/Rewrite/.test(x.reason))return 'local';
 if(x.status!=='NOERROR')return 'error';
 return 'allowed';
}
return view.extend({
 load(){return Promise.all([L.resolveDefault(read(),null),L.resolveDefault(uci.load('dhcp'),null)]);},
 render(data){
  const domain=uci.sections('dhcp','dnsmasq')[0]?.domain || '—';
  const stamp=E8('span','wg-muted'),pause=E8('button','cbi-button ag-pause',t('Pause','Пауза'));
  pause.type='button';pause.setAttribute('aria-pressed','false');
  const head=E8('div','ag-head',E8('h2','','AdGuard Home'),E8('div','ag-stamp',stamp,pause));
  const stats=E8('div','ag-stats'),services=E8('div','ag-services');
  const card=(title,node)=>E8('section','du-box ag-card',E8('h3','',title),node);
  const launch=E8('a','cbi-button cbi-button-apply ag-launch',t('Open native interface','Открыть родную панель'),icon('chev',16));
  launch.href=L.url('admin','unified_agh','index.html');
  launch.target='_blank';launch.rel='noopener noreferrer';
  head.lastChild.append(launch);
  const recent=E8('div','ag-records'),counter=E8('span','wg-muted'),sequence=E8('div','ag-sequence');
  const search=E8('input','du-search');search.type='search';search.placeholder=t('Domain or client','Домен или клиент');search.setAttribute('aria-label',search.placeholder);
  const mode=E8('select','ag-filter');mode.setAttribute('aria-label',t('Decision','Решение'));
  mode.append(new Option(t('All requests','Все запросы'),''));
  for(const [k,v] of Object.entries(translations))mode.append(new Option(v,k));
  const bottom=E8('section','du-box ag-card ag-bottom',E8('div','ag-head',E8('h3','',t('Recent DNS requests','Последние DNS-запросы')),E8('div','ag-filters',search,mode)),sequence,recent,counter);
  const el=E8('div','ag-page',head,E8('div','ag-grid',card(t('DNS filtering','Фильтрация DNS'),stats),card(t('Services','Сервисы'),services)),bottom);
  let rows=[],paused=false,busy=false,available=false;
  function show(){
   const q=search.value.toLowerCase().trim();
   const filtered=rows.filter(x=>(!mode.value||decision(x)===mode.value)&&[x.name,x.client].some(v=>txt(v).toLowerCase().includes(q)));
   recent.replaceChildren();
   counter.textContent=available?filtered.length+' / '+rows.length:'';
   if(!filtered.length){
    recent.append(E8('p','wg-muted',available?(rows.length?t('No matches','Совпадений нет'):t('No recent entries','В журнале нет записей')):t('Query log unavailable','Журнал недоступен')));
    return;
   }
   const labels=[t('Domain','Домен'),t('Client','Клиент'),t('Decision','Решение'),t('Time','Время'),t('Latency','Ответ')];
   recent.append(E8('div','ag-entry ag-label',labels.map(v=>E8('span','',v))));
   for(const x of filtered){
    const type=decision(x),result=E8('span','ag-result '+type,translations[type]);
    result.title=txt(x.status)+' · '+txt(x.reason);
    recent.append(E8('div','ag-entry',E8('div','ag-name',E8('b','',txt(x.name)),E8('small','',txt(x.kind))),E8('div','ag-client',txt(x.client)),result,E8('time','',time(x.time)),E8('span','ag-ms',x.ms!=null?fmt(Number(x.ms),1)+t(' ms',' мс'):'—')));
   }
  }
  function update(s){
   stats.replaceChildren();services.replaceChildren();sequence.replaceChildren();
   const online=s?.available===true;
   available=online&&Array.isArray(s.items);
   rows=available?s.items.slice(0,40):[];
   stamp.textContent=online?t('Updated ','Обновлено ')+time(Date.now()):t('No live data','Нет данных');
   const n=s?.queries,k=s?.blocked,rate=n>0&&Number.isFinite(k)?' · '+fmt(k*100/n,1)+'%':'';
   const span=s?.interval===86400000?t('Requests in 24 h','Запросов за сутки'):t('Requests in period','Запросов за период');
   stats.append(row(t('Service','Сервис'),badge(t('Running','Работает'),t('Unavailable','Недоступен'),online)),
    row(span,fmt(n)),row(t('Blocked by filters','Заблокировано фильтрами'),fmt(k)+rate),
    row(t('Average response','Среднее время ответа'),Number.isFinite(s?.average)?fmt(s.average*1000,1)+t(' ms',' мс'):'—'),
    row(t('Local domain · LuCI','Локальный домен · LuCI'),domain));
   const pod=E8('a','ag-service',icon('pod'),E8('b','','Podkop'),badge(t('Rules active','Правила активны'),t('No data','Нет данных'),s?.podkop===true));
   if(document.querySelector('#topmenu a[href$="/services/podkop"]'))pod.href=L.url('admin','services','podkop');
   const ag=E8('div','ag-service',icon('guard'),E8('b','','AdGuard Home',E8('small','wg-muted',online?txt(s.version):'')),badge(t('Protection on','Защита вкл.'),online?t('Protection off','Защита выкл.'):t('No data','Нет данных'),online&&s.protection===true));
   services.append(pod,ag);
   if(!online)services.append(E8('p','wg-muted',t('Check AdGuard Home, local API port 3000 and credentials.','Проверьте службу, локальный API на порту 3000 и данные входа.')));
   for(const x of [...rows].reverse()){
    const k=decision(x),dot=E8('i',k);dot.title=time(x.time)+' · '+txt(x.name)+' · '+translations[k];sequence.append(dot);
   }
   show();
  }
  async function refresh(){
   if(paused||busy||document.hidden||!el.isConnected)return;
   busy=true;
   try{const state=await L.resolveDefault(read(),null);if(!paused&&el.isConnected)update(state);}
   finally{busy=false;}
  }
  function clear(){rows=[];sequence.replaceChildren();recent.replaceChildren();search.value='';}
  pause.onclick=()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?t('Resume','Продолжить'):t('Pause','Пауза');if(paused)stamp.textContent=t('Paused','На паузе');else refresh();};
  mode.onchange=show;search.oninput=show;update(data[0]);poll.add(refresh,15);
  window.addEventListener('pagehide',clear,{once:true});
  return el;
 },
 handleSaveApply:null,handleSave:null,handleReset:null
});
