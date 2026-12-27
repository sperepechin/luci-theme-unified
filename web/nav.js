/* Enhance the actual LuCI menu after Bootstrap has applied access rules. */
(() => {
 'use strict';
 const source=document.getElementById('topmenu');
 if (!source) return;
 const create=(tag,cls,label)=>{
   const n=document.createElement(tag);
   n.className=cls;
   if(label) n.textContent=label;
   return n;
 };
 const enhance=()=>{
   if(!source.childElementCount) return;
   observer.disconnect();
   const nav=create('nav','wg-nav');
   nav.id='wg-nav';
   const path=location.pathname.replace(/\/+$/,'');
   const dispatch=window.L?.env?.dispatchpath?.join('/');
   const links=[];
   for (const item of source.children) {
     const a=item.querySelector(':scope > a');
     if(!a) return;
     const children=item.querySelectorAll(':scope > ul > li > a');
     if (!children.length) {
       if(a.getAttribute('href')==='#') return;
       const link=a.cloneNode(true);
       nav.append(link); links.push(link);
       continue;
     }
     const group=create('details','wg-group');
     group.append(create('summary','',a.textContent));
     for(const child of children){
       const link=child.cloneNode(true);
       links.push(link); group.append(link);
     }
     nav.append(group);
   }
   if(!links.length) return;
   const best=links.filter(a=>{
     const href=a.pathname.replace(/\/+$/,'');
     return href && (path===href || path.startsWith(href+'/') ||
       (dispatch && ('/'+dispatch+'/').includes('/'+href.split('/').slice(-3).join('/')+'/')));
   }).sort((a,b)=>b.pathname.length-a.pathname.length)[0];
   if(best) {
     best.setAttribute('aria-current','page');
     const d=best.closest('details');
     if(d) d.open=true;
   } else if (nav.querySelector('details')) nav.querySelector('details').open=true;
   const ru=document.documentElement.lang.startsWith('ru'),icon=window.DarkUI?.icon;
   if(icon){
    const glyph={overview:'grid',network:'net',wireless:'wifi',routes:'net',routesj:'net',firewall:'guard',nftables:'guard',diagnostics:'activity',podkop:'pod','unified-adguardhome':'guard',adguardhome:'guard',startup:'rack',system:'gear',admin:'guard',flash:'rack','package-manager':'archiveBox',software:'archiveBox',attendedsysupgrade:'updateArrows',leds:'ledBulb',logs:'log',processes:'chip',realtime:'activity',dhcp:'devices',dns:'globe',logout:'chev',crontab:'time',reboot:'restartArrow',mounts:'rack',channel_analysis:'wifi'};
    for(const a of links){
     const key=/\/system\/attendedsysupgrade(?:\/|$)/.test(a.pathname)?'attendedsysupgrade':a.pathname.replace(/\/+$/,'').split('/').pop();a.prepend(icon(glyph[key]||'grid',17));
     if(key==='overview'&&a.pathname.endsWith('/status/overview')){
      a.lastChild.textContent=ru?'Обзор сети':'Overview';
      const client=create('a','du-clients',ru?'Клиенты':'Clients');client.href=a.href+'#clients';client.prepend(icon('devices',17));a.after(client);
     }
    }
    const groups=[...nav.querySelectorAll('details')];
    const priority=['network','services','system','status'];
    const netGroup=nav.querySelector('a[href$="/network/network"]')?.closest('details');
    const statusGroup=nav.querySelector('a[href$="/status/overview"]')?.closest('details');
    if(netGroup && statusGroup){
      for(const path of ['status/overview#clients','status/overview']){
        const node=nav.querySelector('a[href$="/'+path+'"]');
        if(node)netGroup.querySelector('summary').after(node);
      }
      const names={'status/routes':['Route table','Таблица маршрутов'],'status/nftables':['Firewall status','Состояние межсетевого экрана'],'network/wireless':['Wi-Fi','Wi-Fi'],'network/firewall':['Firewall','Межсетевой экран'],'system/flash':['Backup & firmware','Бэкап и прошивка'],'system/attendedsysupgrade':['System update','Обновление системы']};
      for(const [path,labels] of Object.entries(names)){const a=nav.querySelector('a[href$="/'+path+'"]');if(a)a.lastChild.textContent=labels[ru?1:0];}
      const service=nav.querySelector('a[href$="/system/startup"]'),apps=nav.querySelector('a[href$="/services/podkop"]')?.closest('details');
      if(service&&apps){service.lastChild.textContent=ru?'Службы':'Services';apps.append(service);}
    }
    for(const group of groups){
     const key=group===netGroup?'network':group===statusGroup?'status':group.querySelector('a').pathname.split('/').at(-2);
     group.open=true;group.style.order=priority.includes(key)?priority.indexOf(key):5;
    }
    const prev=nav.querySelector(':scope > a');if(prev)prev.style.order=8;
    const search=create('input','du-nav-search');search.type='search';search.placeholder=ru?'Поиск по меню':'Search menu';search.setAttribute('aria-label',search.placeholder);
    search.addEventListener('input',()=>{const v=search.value.toLowerCase();for(const g of groups){const a=[...g.querySelectorAll('a')];for(const n of a)n.hidden=!n.textContent.toLowerCase().includes(v);g.hidden=a.every(n=>n.hidden);if(v&&!g.hidden)g.open=true;}});
    nav.prepend(search);
    const gear=document.querySelector('.wg-appearance-open');if(gear)gear.replaceChildren(icon('gear',20));
    const host=document.querySelector('header .wg-device');if(host){if(best)host.textContent=best.textContent;host.prepend(icon('router',19),create('span','du-path',best?.closest('details')?.querySelector('summary')?.textContent?.trim()||'LuCI'),icon('chev',13));}
    const hostname=document.title.split(' | ')[0];
    const footer=create('div','ux-host');footer.append(icon('router',19),create('span','',hostname));
    footer.style.order='12';nav.append(footer);
    if(best)requestAnimationFrame(()=>{if(best.offsetTop>nav.clientHeight-70)nav.scrollTop=best.offsetTop-nav.clientHeight/2;});
   }
   const toggle=create('button','wg-toggle','☰');
   toggle.type='button';
   toggle.setAttribute('aria-label',document.documentElement.lang.startsWith('ru')?'Меню':'Menu');
   toggle.setAttribute('aria-controls',nav.id);
   const show=open=>{
     document.body.classList.toggle('wg-open',open);
     toggle.setAttribute('aria-expanded',String(open));
     toggle.textContent=open?'×':'☰';
   };
   show(false);
   toggle.addEventListener('click',()=>show(!document.body.classList.contains('wg-open')));
   document.addEventListener('keydown',e=>{
     if(e.key==='Escape' && document.body.classList.contains('wg-open')){show(false);toggle.focus();}
   });
   document.addEventListener('click',e=>{
     if(!nav.contains(e.target) && !toggle.contains(e.target)) show(false);
   });
   source.parentElement.prepend(toggle);
   source.after(nav);
   document.body.classList.add('wg-ready');
 };
 const observer=new MutationObserver(enhance);
 observer.observe(source,{childList:true});
 enhance();
})();
