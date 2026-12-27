/* Local-only display preferences; never touches device configuration. */
(() => {
 'use strict';
 const root=document.documentElement, ru=root.lang.startsWith('ru'), t=(a,b)=>ru?b:a;
 const key='luci-dark-ui.preferences.v1', defaults={brand:'OpenWrt',accent:'adaptive',art:true,mode:'dark'};
 const palettes={adaptive:['#3ee2c1','#94ffea','#27cbb0'],teal:['#3ee2c1','#94ffea','#27cbb0'],blue:['#87b6ff','#c4dcff','#739ff1'],violet:['#c6a5ff','#e4d4ff','#a88ae7'],amber:['#efbc72','#ffe1ae','#dca456']};
 const lightPalettes={adaptive:['#1566d4','#114eaa','#125dbd'],teal:['#087d75','#035e58','#087267'],blue:['#285caa','#194581','#2c63ad'],violet:['#7047bb','#573498','#8059c5'],amber:['#985710','#6e3d08','#ae6b15']};
 const themes={
 clay:[['#ffa98d','','#201515','#30201e','#271918','#412b27','#614037','#ffede7','#e3bdb3'],['#9b3d27','','#fbefe8','#fffaf6','#fff5ef','#f6dfd3','#e5c4b5','#40251c','#765044']],
 honey:[['#ffce78','','#1f1911','#2c2417','#241e15','#433623','#574a32','#fff4dc','#dbc9a7'],['#875300','','#faf2df','#fffdf6','#fff8e9','#f4e5c6','#dfcea9','#382b18','#69573b']],
 rose:[['#ffacc0','','#20151c','#302129','#281923','#412c38','#604350','#ffeef3','#dfbbc9'],['#9b3655','','#fcf0f1','#fffafa','#fff4f5','#f7e1e6','#e4c4ce','#40212d','#794c5c']],
 ocean:[['#64d6ff','#113047','#081622','#102333','#0b1c29','#18354b','#28465a','#e6f5ff','#adc6d6'],['#00678d','#d5edfa','#edf7fc','#ffffff','#f6fbff','#dceff9','#c5ddea','#123345','#476578']],
 forest:[['#85e2a2','#214832','#0a1712','#12261e','#0f2019','#203b2e','#325342','#e6f7e9','#aec8b8'],['#136638','#dcf5dc','#f0f7ef','#ffffff','#f7fcf6','#e1efdf','#c6ddcb','#153423','#496551']],
 plum:[['#d7adff','#42275f','#191321','#251c30','#1f1729','#362746','#493857','#f6edff','#c9b8d7'],['#783998','#f1e2fa','#f8f2fc','#ffffff','#fcf8ff','#efe3f7','#dfcfe9','#372045','#70587d']],
 sand:[['#ffbd83','#5c361f','#1c1613','#2a211c','#211a16','#3a2e26','#504033','#fff2e4','#d2bda9'],['#944510','#f7e7d4','#faf5eb','#fffdfa','#fff9f0','#f4e8d6','#e3d4be','#412a1b','#735f49']]
 };
 for(const [id,[dark,light]] of Object.entries(themes)){
  palettes[id]=[dark[0],dark[0],dark[0]];lightPalettes[id]=[light[0],light[0],light[0]];
 }
 const surfaces={
 teal:['#c9e8e4','#effcf9','#dcf4ef','#b9e2dd','#92bdb8','#113d39','#375f5b','#addbd5'],
 blue:['#d4e4fc','#f4f8ff','#e5efff','#c3dbfc','#9bb6dc','#172f54','#40597c','#bed5f5'],
 violet:['#e1dcfa','#faf7ff','#eee9ff','#d6cdf5','#bcb0df','#302254','#5e517a','#d2c8f4'],
 amber:['#f5dfb4','#fff9ec','#fff1d2','#f4d49b','#d5b479','#49300d','#70522a','#efd09b'],
 forest:['#d1e6d3','#f3fbef','#e1f1df','#bfdfc0','#9abc9f','#153a27','#3d6048','#bbd8c0'],
 ocean:['#c4e6f4','#f0faff','#dcf2fa','#b5deef','#8bb7ca','#123c52','#385c70','#abd6ea'],
 plum:['#ebd6ef','#fff7ff','#f6e5fa','#e8c9ef','#caa6d2','#45234f','#694675','#dfbde7'],
 sand:['#ead7bd','#fff9ee','#f7ebd8','#e7cda9','#c9ab82','#482f1d','#694d36','#dec5a4'],
 clay:['#f4d1bf','#fff6ed','#ffe7db','#f4c4ae','#dca58d','#51291f','#794638','#edbca7'],
 honey:['#f8e4ae','#fffbed','#fff3ce','#f4d584','#d5b66e','#442e0c','#71551f','#efd08d'],
 rose:['#f4d4de','#fff6f8','#ffe6ee','#f5c2d3','#dca4b9','#4f2035','#77445a','#edbed0']
 };
 const media=matchMedia('(prefers-color-scheme: light)');
 const tokens={bg:t('Page','Фон страницы'),card:t('Cards','Карточки'),nav:t('Sidebar','Боковое меню'),field:t('Fields','Поля'),soft:t('Highlight','Подсветка'),edge:t('Borders','Границы'),text:t('Text','Текст'),dim:t('Secondary text','Подписи'),accent:t('Accent','Акцент'),focus:t('Focus','Фокус'),good:t('Success','Успех'),warn:t('Warning','Предупреждение'),danger:t('Error','Ошибка'),rx:t('Receive','Приём'),tx:t('Transmit','Отдача'),blue:t('Third series','Третья линия')};
 const prop=k=>(['rx','tx','blue'].includes(k)?'--du-':'--wg-')+k;
 const hex=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
 const copyColors=x=>Object.fromEntries(['dark','light'].map(m=>[m,Object.fromEntries(Object.keys(tokens).filter(k=>hex(x?.[m]?.[k])).map(k=>[k,x[m][k]]))]));
 const ink=c=>{const l=c.slice(1).match(/../g).reduce((a,v,i)=>{let x=parseInt(v,16)/255;return a+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0);return l>.179?'#000000':'#ffffff'};
 const normalize=x=>({colors:copyColors(x?.colors),custom:/^#[0-9a-f]{6}$/i.test(x?.custom)?x.custom:null,brand:typeof x?.brand==='string'?x.brand.trim().slice(0,24)||defaults.brand:defaults.brand,accent:typeof x?.accent==='string'&&Object.hasOwn(palettes,x.accent)?x.accent:defaults.accent,art:x?.art!==false,mode:['dark','light','auto'].includes(x?.mode)?x.mode:defaults.mode});
 const extraKey='luci-ui.layout.1';
 const rows=['device','traffic','ports'], labels=[t('Device and system','Устройство и система'),t('Traffic and clients','Трафик и клиенты'),t('Ports and services','Порты и сервисы')];
 const safeLogo=v=>typeof v==='string'&&v.length<135000&&/^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/.test(v)?v:'';
 let extras={order:rows.slice(),logo:'',flip:false};
 try{
  const v=JSON.parse(localStorage.getItem(extraKey));
  if(v){extras.logo=safeLogo(v.logo);extras.flip=v.flip===true;
   if(Array.isArray(v.order)&&v.order.length===3&&rows.every(id=>v.order.includes(id)))extras.order=v.order;}
 }catch{}
 function arrange(){
  root.dataset.flip=extras.flip?'1':'0';
  if(extras.logo)root.style.setProperty('--ui-mark','url("'+extras.logo+'")');else root.style.removeProperty('--ui-mark');
  const grid=document.querySelector('.wg-dash-grid');if(!grid)return;
  const parts={device:['hero','resources'],traffic:['traffic','clients'],ports:['ports','quick']};
  for(const id of extras.order)for(const cls of (extras.flip?parts[id].slice().reverse():parts[id])){
   const n=grid.querySelector('.wg-'+cls);if(n)grid.append(n);
  }
  window.dispatchEvent(new Event('resize'));
 }
 window.duArrange=arrange;arrange();
 let settings=defaults;
 try{settings=normalize(JSON.parse(localStorage.getItem(key)));}catch{}
 function apply(s){
  const mode=s.mode==='auto'?(media.matches?'light':'dark'):s.mode;
  root.dataset.duMode=mode;root.dataset.darkmode=String(mode==='dark');
  let [a,f,m]=(mode==='light'?lightPalettes:palettes)[s.accent];
  if(s.custom){
   const rgb=s.custom.slice(1).match(/../g).map(x=>parseInt(x,16));
   const lum=v=>v.reduce((sum,c,i)=>sum+[.2126,.7152,.0722][i]*(c<=10?c/3294.6:((c/255+.055)/1.055)**2.4),0);
   const dark=mode==='dark';
   for(let i=0;i<32&&(dark?lum(rgb)<.48:lum(rgb)>.125);i++)for(let j=0;j<3;j++)rgb[j]=Math.round(rgb[j]*.9+(dark?25.5:0));
   a=f=m='#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  for(const [k,v] of Object.entries({'--wg-accent':a,'--wg-focus':f,'--primary-color-high':a,'--primary-color-medium':m,'--primary-color-low':f,'--wg-brand':JSON.stringify(s.brand)}))root.style.setProperty(k,v);
  const light=mode==='light'&&surfaces[s.accent],colors=light||themes[s.accent]?.[mode==='light'?1:0];
  ['bg','card','field','soft','edge','text','dim','nav'].forEach((name,i)=>{
   const prop='--wg-'+name;
   if(colors)root.style.setProperty(prop,colors[light?i:i===7?4:i+2]);else root.style.removeProperty(prop);
  });
  const overrides=s.colors?.[mode]||{};
  for(const k of Object.keys(tokens)){
   if(hex(overrides[k]))root.style.setProperty(prop(k),overrides[k]);
   else if(!['bg','card','field','soft','edge','text','dim','nav','accent','focus'].includes(k))root.style.removeProperty(prop(k));
  }
  const base=overrides.accent||a;
  if(overrides.accent)for(const k of ['--primary-color-high','--primary-color-medium'])root.style.setProperty(k,base);
  for(const k of ['--du-08241e','--du-action-text'])root.style.setProperty(k,ink(base));
  root.dataset.art=s.art?'on':'off';
  const brand=document.querySelector('.wg-brand-label');if(brand)brand.textContent=s.brand;
  window.dispatchEvent(new Event('dark-ui-mode'));
 }
 apply(settings);
 const header=document.querySelector('header');
 const el=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n;};
 const toggle=el('button','wg-mode-toggle');toggle.type='button';
 const updateToggle=()=>{const light=root.dataset.duMode==='light';toggle.replaceChildren(window.DarkUI?.icon(light?'moon':'sun',18)||(light?'☾':'☀︎'));toggle.title=light?t('Dark appearance','Тёмная тема'):t('Light appearance','Светлая тема');toggle.setAttribute('aria-label',toggle.title);};
 function storeSettings(){try{localStorage.setItem(key,JSON.stringify(settings));return true;}catch{return false;}}
 toggle.onclick=()=>{settings=normalize({...settings,mode:root.dataset.duMode==='light'?'dark':'light'});apply(settings);storeSettings();};
 window.addEventListener('DOMContentLoaded',updateToggle);window.addEventListener('dark-ui-mode',updateToggle);media.addEventListener('change',()=>{if(settings.mode==='auto')apply(settings);});
 updateToggle();
 if(header)header.insertBefore(toggle,header.querySelector('#indicators'));else document.body.append(toggle);
 if(!header)return;
 const open=el('button','wg-appearance-open','⚙︎');open.type='button';open.title=t('Appearance','Оформление');open.setAttribute('aria-label',open.title);
 const d=el('dialog','wg-appearance');d.setAttribute('aria-label',open.title);
 const h=el('h3','',open.title),desc=el('p','wg-muted',t('Preferences are saved in this browser only.','Настройки сохраняются только в этом браузере.'));
 const brand=el('input');brand.maxLength=24;brand.type='text';
 const accent=el('select');for(const [v,label] of Object.entries({adaptive:t('Theme default','Цвет темы'),teal:t('Teal','Бирюзовый'),blue:t('Blue','Синий'),violet:t('Violet','Фиолетовый'),amber:t('Amber','Янтарный'),ocean:t('Ocean','Океан'),forest:t('Forest','Лес'),plum:t('Plum','Слива'),sand:t('Sand','Песок'),clay:t('Terracotta','Терракота'),honey:t('Honey','Мёд'),rose:t('Tea rose','Чайная роза')})){const o=el('option','',label);o.value=v;accent.append(o);}
 const mode=el('select');for(const [v,label] of Object.entries({dark:t('Dark','Тёмная'),light:t('Light','Светлая'),auto:t('System','Системная')})){const o=el('option','',label);o.value=v;mode.append(o);}
 const art=el('input');art.type='checkbox';
 function field(label,control){const l=el('label','wg-pref-field',label);l.append(control);return l;}
 const save=el('button','cbi-button cbi-button-positive',t('Save','Сохранить')),reset=el('button','cbi-button',t('Defaults','По умолчанию')),close=el('button','cbi-button',t('Cancel','Отмена'));
 const warning=el('p','wg-muted');
 const logo=el('input');logo.type='file';logo.accept='image/png,image/jpeg,image/webp';logo.setAttribute('aria-label',t('Logo','Логотип'));
 const img=el('img','du-preview');img.alt='';const remove=el('button','btn',t('Remove','Убрать'));remove.type='button';
 const logoBox=el('div','du-logo-box');const chooser=el('button','btn du-browse',t('Choose file','Выбрать файл')),filename=el('span','du-filename');
 chooser.type='button';chooser.onclick=()=>logo.click();logo.hidden=true;
 logoBox.append(img,el('div','du-fileline'),remove,logo);logoBox.children[1].append(chooser,filename);
 const order=el('div','du-order');let draft=[],data='',job=0;
 const flip=el('input');flip.type='checkbox';
 const persist=el('input');persist.type='checkbox';persist.className='du-history-opt';
 const update=()=>{filename.textContent=logo.files?.[0]?.name||(data?t('Saved logo','Логотип сохранён'):t('No file chosen','Файл не выбран'));filename.title=filename.textContent;img.src=data||'/luci-static/dark-ui/device-mark.svg';remove.disabled=!data;};
 const showOrder=()=>{order.replaceChildren();draft.forEach((id,i)=>{
  const label=labels[rows.indexOf(id)],row=el('div','du-position');row.append(el('span','',label));
  for(const delta of [-1,1]){const ctl=el('button','btn',delta<0?'↑':'↓');ctl.type='button';ctl.disabled=!draft[i+delta];ctl.setAttribute('aria-label',label+' '+ctl.textContent);
   ctl.onclick=()=>{[draft[i],draft[i+delta]]=[draft[i+delta],draft[i]];showOrder();order.children[i+delta].querySelector('button:not(:disabled)')?.focus();};row.append(ctl);}
  order.append(row);
 });};
 function clearLogo(){job++;data='';logo.value='';save.disabled=false;update();}
 remove.onclick=clearLogo;
 logo.onchange=async()=>{
  const file=logo.files[0];if(!file)return;const id=++job;save.disabled=true;
  try{
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>524288)throw Error();
   const bitmap=await createImageBitmap(file,{resizeQuality:'high'});
   try{
    if(id!==job)return;
    const scale=Math.min(1,144/Math.max(bitmap.width,bitmap.height));
    const canvas=el('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    data=safeLogo(canvas.toDataURL('image/png'));if(!data)throw Error();
    warning.textContent='';update();
   }finally{bitmap.close();}
  }catch{warning.textContent=t('Choose PNG, JPG or WebP up to 512 KiB','Выберите PNG, JPG или WebP до 512 КиБ');logo.value='';}
  finally{if(id===job)save.disabled=false;}
 };
 let edits,legacy;
 const editor=el('details','du-extra du-colors'),caption=el('summary'),grid=el('div','du-swatch-grid'),resetColors=el('button','btn',t('Reset this mode','Сбросить цвета режима'));
 resetColors.type='button';
 editor.append(caption,el('p','wg-muted',t('Edits override the palette in this mode only.','Выбранные цвета заменяют цвета палитры только в этом режиме.')),grid,resetColors);
 const controls={};
 const current=()=>root.dataset.duMode;
 function refresh(){
  const css=getComputedStyle(root);
  caption.textContent=t('Edit palette · ','Изменить палитру · ')+(current()==='light'?t('Light','Светлая'):t('Dark','Тёмная'));
  for(const [k,[sw,code]] of Object.entries(controls)){
   let v=css.getPropertyValue(prop(k)).trim();
   if(/^#[a-f0-9]{3}$/i.test(v))v=v.replace(/[a-f0-9]/gi,x=>x+x);
   code.value=sw.value=hex(v)?v:'#888888';code.removeAttribute('aria-invalid');
  }
 }
 const preview=()=>apply({...settings,colors:edits,custom:legacy,mode:mode.value,accent:accent.value,art:art.checked});
 for(const [k,label] of Object.entries(tokens)){
  const sw=el('input'),code=el('input'),cell=el('div','du-color-cell');
  sw.type='color';code.type='text';code.maxLength=7;code.spellcheck=false;
  sw.setAttribute('aria-label',label);code.setAttribute('aria-label',label+' HEX');
  sw.dataset.token=k;controls[k]=[sw,code];
  sw.oninput=()=>{code.value=edits[current()][k]=sw.value;code.removeAttribute('aria-invalid');preview()};
  code.oninput=()=>{const v=code.value.startsWith('#')?code.value:'#'+code.value;if(hex(v)){sw.value=edits[current()][k]=v;code.removeAttribute('aria-invalid');preview()}else code.setAttribute('aria-invalid','true')};
  code.onblur=()=>{code.value=sw.value;code.removeAttribute('aria-invalid')};
  cell.append(el('span','',label),sw,code);grid.append(cell);
 }
 resetColors.onclick=()=>{edits[current()]={};preview();refresh()};
 function fill(){edits=copyColors(settings.colors);legacy=settings.custom;job++;save.disabled=false;data=extras.logo;logo.value='';draft=extras.order.slice();flip.checked=extras.flip;persist.checked=!!window.DUTimeline?.enabled;update();showOrder();brand.value=settings.brand;accent.value=settings.accent;art.checked=settings.art;mode.value=settings.mode;warning.textContent='';refresh();}
 mode.onchange=()=>{preview();refresh()};art.onchange=preview;
 accent.onchange=()=>{legacy=null;preview();refresh()};
 d.addEventListener('close',()=>apply(settings));
 open.onclick=()=>{fill();d.showModal();};
 save.onclick=()=>{extras={order:draft.slice(),logo:data,flip:flip.checked};arrange();settings=normalize({colors:edits,custom:legacy,brand:brand.value,accent:accent.value,art:art.checked,mode:mode.value});apply(settings);try{localStorage.setItem(key,JSON.stringify(settings));localStorage.setItem(extraKey,JSON.stringify(extras));
 if(window.DUTimeline&&!DUTimeline.change(persist.checked))throw Error();d.close();}catch{warning.textContent=t('Applied for this page only: storage unavailable.','Применено только на этой странице: хранилище недоступно.');}};
 reset.onclick=()=>{edits=copyColors(null);legacy=null;draft=rows.slice();clearLogo();showOrder();flip.checked=false;persist.checked=false;brand.value=defaults.brand;accent.value=defaults.accent;art.checked=defaults.art;mode.value=defaults.mode;preview();refresh();};
 close.onclick=()=>d.close();
 d.append(h,desc,field(t('Display name','Название'),brand),field(t('Color scheme','Цветовая схема'),mode),field(t('Palette','Палитра'),accent),editor,field(t('Device illustration','Иллюстрация устройства'),art),el('small','wg-muted',t('Router image on the login and overview pages.','Изображение роутера на страницах входа и обзора.')),warning,el('div','wg-pref-actions'));
 const opts=el('details','du-extra'),summary=el('summary','',t('Logo and dashboard layout','Логотип и виджеты обзора'));
 opts.append(summary,el('p','wg-muted',t('PNG, JPEG or WebP up to 512 KiB','PNG, JPEG или WebP до 512 КиБ')),logoBox,order,field(t('Swap columns','Поменять столбцы местами'),flip));
 warning.before(opts,field(t('Keep 7 days of history','Хранить историю 7 дней'),persist),el('p','wg-muted',t('Five-minute averages in this browser while viewing charts. Turning this off clears history on save.','Средние за 5 минут сохраняются в браузере при просмотре графика. Отключение удалит историю при сохранении.')));
 d.lastChild.append(reset,close,save);document.body.append(d);
 header.insertBefore(open,header.querySelector('#indicators'));
})();
