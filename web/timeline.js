/* Local numerical samples only. No URLs, connection records, identifiers of
 * clients or credentials. Buckets are bounded and pruned after seven days. */
(()=>{
 'use strict';
 const ru=document.documentElement.lang.startsWith('ru'),t=(en,r)=>ru?r:en;
 const periods=[[3600,t('1 h','1 ч')],[86400,t('24 h','24 ч')],[604800,t('7 d','7 д')]];
 const key='luci-ui.metrics.1',retain=604800,store=new Map();
 let enabled=false,failed=false,dirty=false,stamp=0;
 function load(){
  try{
   const obj=JSON.parse(localStorage.getItem(key));
   if(!obj||obj.enabled!==true)return;
   enabled=true;
   for(const [id,arr] of Object.entries(obj.channels||{}).slice(0,12)){
    if(!Array.isArray(arr))continue;
    const valid=arr.slice(-2017).filter(v=>Array.isArray(v)&&v.length>=4&&v.length<=5&&v.every(n=>Number.isFinite(n)&&n>=0)&&v[0]>Date.now()/1000-retain&&v[1]>0);
    if(valid.length)store.set(id,valid);
   }
  }catch{}
 }
 function flush(){
  if(!enabled||failed||!dirty)return;
  try{
   const now=Date.now()/1000;
   for(const [id,arr] of store){
    while(arr.length&&arr[0][0]<now-retain)arr.shift();
    if(!arr.length)store.delete(id);
   }
   localStorage.setItem(key,JSON.stringify({enabled:true,channels:Object.fromEntries(store)}));
   dirty=false;stamp=Date.now();
  }catch{failed=true;}
 }
 load();
 function record(channel,ts,values){
  if(!enabled||!values.every(v=>Number.isFinite(v)&&v>=0)||!Number.isFinite(ts)||ts<1||ts>Date.now()/1000+120)return;
  const arr=store.get(channel)||[],last=arr.at(-1),bucket=Math.floor(ts/300);
  if(last&&ts<=last[0])return;
  if(last&&Math.floor(last[0]/300)===bucket&&last.length===values.length+2){
   last[0]=ts;last[1]++;values.forEach((v,i)=>{last[2+i]+=v;});
  }else arr.push([ts,1,...values]);
  if(arr.length>2017)arr.shift();
  if(!store.has(channel)&&store.size>=12)store.delete(store.keys().next().value);
  store.set(channel,arr);dirty=true;
  if(Date.now()-stamp>=60000)flush();
 }
 function series(channel,now,windowSeconds){
  return (store.get(channel)||[]).filter(row=>row[0]>=now-windowSeconds&&row[0]<=now).map(row=>({time:row[0],v:row.slice(2).map(val=>val/row[1])}));
 }
 function options(select){
  for(const [sec,label] of periods)select.append(new Option(label,String(sec)));
  select.title=t('Over 5 min: local five-minute averages while the tab is open','Свыше 5 минут — локальные средние за 5 минут при открытой вкладке');
 }
 function note(){
  return !enabled?t('Enable history in Appearance','Включите историю в оформлении'):failed?t('Storage full · session only','Нет места · только текущий сеанс'):t('5-minute means · open tabs only','Средние за 5 мин · только открытые вкладки');
 }
 function stampText(time,period){
  const d=new Date(time);
  return (period>86400?d.toLocaleDateString(ru?'ru':'en',{day:'2-digit',month:'2-digit'})+' ':'')+d.toTimeString().slice(0,period>300?5:8);
 }
 function change(on){
  if(on){enabled=true;failed=false;dirty=true;flush();}
  else{store.clear();enabled=false;failed=false;dirty=false;try{localStorage.removeItem(key);}catch{failed=true;}}
  return !failed;
 }
 window.addEventListener('pagehide',flush);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){
  if(!e.newValue){enabled=false;store.clear();dirty=false;return;}
  // Keep the most recent bucket from other tabs without accumulating it twice.
  const before=new Map(store);load();
  for(const [id,arr] of before)if(arr.at(-1)?.[0]>(store.get(id)?.at(-1)?.[0]||0))store.set(id,arr);
 }});
 window.DUTimeline={record,series,options,note,stampText,change,periods,get enabled(){return enabled;}};
})();
