/* theme.js */
(() => {
  'use strict';
  const palette=['#c3ff52','#b49aff','#62ddff','#b91c1c','#ffd166','#ffad66'];
  let accent=palette[0];try{let saved=localStorage.getItem('nexus-accent');if(['#ff9ad5','#ff5c5c'].includes(saved)){saved='#b91c1c';localStorage.setItem('nexus-accent',saved)}if(palette.includes(saved))accent=saved}catch{}
  let scrollColors=true;try{scrollColors=localStorage.getItem('nexus-scroll-colors')!=='off'}catch{}
  let anchor=window.scrollY,base=palette.indexOf(accent),frame=0,lastPaint=0,lastScroll=anchor,lastStep=null;const swatches=[...document.querySelectorAll('.swatch[data-color]')];const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  function paint(color){
    document.documentElement.style.setProperty('--accent',color);
    const linear=rgb(color).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
    document.documentElement.classList.toggle('dark-accent',linear[0]*.2126+linear[1]*.7152+linear[2]*.0722<.179);
    swatches.forEach(button=>{const selected=button.dataset.color===color;if(button.getAttribute('aria-pressed')!==String(selected)){button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected))}});
  }
  function apply(color,save=false){if(!palette.includes(color))return;accent=color;base=palette.indexOf(color);anchor=window.scrollY;lastScroll=anchor;lastStep=null;paint(color);if(save)try{localStorage.setItem('nexus-accent',color)}catch{}}
  function updateScroll(now){frame=0;if(!scrollColors||document.hidden||document.body.classList.contains('motion-off')||motionPreference.matches)return;const position=window.scrollY,step=Math.floor((position-anchor)/160);if(step===lastStep)return;if(now-lastPaint<80){frame=requestAnimationFrame(updateScroll);return}lastStep=step;lastScroll=position;lastPaint=now;const progress=((base+step/4)%palette.length+palette.length)%palette.length,index=Math.floor(progress),mix=progress-index;const a=rgb(palette[index]),b=rgb(palette[(index+1)%palette.length]);const color='#'+a.map((v,i)=>Math.round(v+(b[i]-v)*mix).toString(16).padStart(2,'0')).join('');paint(color)}
  window.addEventListener('scroll',()=>{if(scrollColors&&!frame)frame=requestAnimationFrame(updateScroll)},{passive:true});
  document.querySelectorAll('.accent-options').forEach(menu=>{const label=document.createElement('label');label.className='scroll-color-setting';label.innerHTML='<input type="checkbox" aria-label="Change theme colors while scrolling"><span>Colors follow your scroll<small>Turn off to keep one color.</small></span>';const input=label.querySelector('input');input.checked=scrollColors;input.addEventListener('change',()=>{scrollColors=input.checked;try{localStorage.setItem('nexus-scroll-colors',scrollColors?'on':'off')}catch{}if(!scrollColors){cancelAnimationFrame(frame);frame=0;paint(accent)}else{anchor=window.scrollY;lastScroll=anchor;base=palette.indexOf(accent)}document.querySelectorAll('.scroll-color-setting input').forEach(other=>other.checked=scrollColors)});menu.append(label)});
  apply(accent);
  document.querySelectorAll('.swatch[data-color]').forEach(button=>button.addEventListener('click',()=>{apply(button.dataset.color,true);const menu=button.closest('.color-menu');if(menu)menu.open=false}));
  document.addEventListener('click',event=>document.querySelectorAll('.color-menu[open]').forEach(menu=>{if(!menu.contains(event.target))menu.open=false}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.color-menu[open]').forEach(menu=>{menu.open=false;menu.querySelector('summary').focus()})});
})();

;
/* navigation.js */
/* Warm likely destinations without intercepting clicks or delaying native navigation. */
(() => {
  'use strict';
  function syncMotion(){let off=matchMedia('(prefers-reduced-motion: reduce)').matches;try{off=off||localStorage.getItem('nexus-motion')==='off'}catch{}document.documentElement.classList.toggle('motion-disabled',off)}
  syncMotion();
  document.addEventListener('click',event=>{if(event.target.closest('#motion-toggle'))queueMicrotask(syncMotion)});
  // Inline icons inherit the selected neon color without extra image requests.
  const icons={
    '/feed.html':'<path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8M8 12h5"/>',
    '/index.html':'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    '/library.html':'<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/><path d="M6 8h1m10 0h1M6 16h1m10 0h1"/>',
    '/events.html':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-14 4h3m4 0h3"/>',
    '/career.html':'<path d="M4 21v-6h5v6m0 0V9h6v12m0 0V3h5v18M2 21h20"/>'
  };
  document.querySelectorAll('.header nav a').forEach(link=>{const path=icons[new URL(link.href,location.href).pathname];if(path&&!link.querySelector('.nav-icon'))link.insertAdjacentHTML('afterbegin',`<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`)});
  // Carry the click glow into the destination without waiting to navigate.
  const glowTimers=new WeakMap();
  function socialGlow(link){clearTimeout(glowTimers.get(link));link.classList.remove('neon-clicked');void link.offsetWidth;link.classList.add('neon-clicked');glowTimers.set(link,setTimeout(()=>link.classList.remove('neon-clicked'),650))}
  try{const entry=JSON.parse(sessionStorage.getItem('nexus-social-entry')||'null');sessionStorage.removeItem('nexus-social-entry');if(entry?.path===location.pathname&&Date.now()-entry.time<8000){document.documentElement.classList.add('social-arrival');setTimeout(()=>document.documentElement.classList.remove('social-arrival'),800)}}catch{}
  document.addEventListener('pointerdown',event=>{const link=event.target.closest?.('a.neon-nav-link');if(link&&event.button===0)socialGlow(link)},{passive:true});
  document.addEventListener('click',event=>{const link=event.target.closest?.('a.neon-nav-link');if(!link||event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==='_blank')return;socialGlow(link);const url=new URL(link.href,location.href);if(url.origin===location.origin&&['/friends.html','/chats.html'].includes(url.pathname))try{sessionStorage.setItem('nexus-social-entry',JSON.stringify({path:url.pathname,time:Date.now()}))}catch{}});
  function glow(link,arrival=false){clearTimeout(glowTimers.get(link));link.classList.remove('nav-activated','nav-arrived');void link.offsetWidth;link.classList.add('nav-activated');if(arrival)link.classList.add('nav-arrived');glowTimers.set(link,setTimeout(()=>link.classList.remove('nav-activated','nav-arrived'),arrival?1750:1200))}
  try{const arrival=JSON.parse(sessionStorage.getItem('nexus-nav-glow')||'null');sessionStorage.removeItem('nexus-nav-glow');if(arrival&&arrival.path===location.pathname&&Date.now()-arrival.time<8000){const active=[...document.querySelectorAll('.header nav a')].find(link=>new URL(link.href,location.href).pathname===arrival.path);if(active)glow(active,true)}}catch{}
  document.querySelectorAll('.header a[href],.header .color-menu summary').forEach(control=>{
    control.addEventListener('pointerdown',event=>{if(event.button===0)glow(control)});
    control.addEventListener('click',event=>{if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;glow(control);if(control.tagName!=='A'||control.target==='_blank')return;const url=new URL(control.href,location.href);if(url.origin===location.origin&&url.pathname!==location.pathname)try{sessionStorage.setItem('nexus-nav-glow',JSON.stringify({path:url.pathname,time:Date.now()}))}catch{}});
  });
  // Game links keep native navigation and carry their own glow into the guide.
  try{const arrival=JSON.parse(sessionStorage.getItem('nexus-game-entry')||'null');sessionStorage.removeItem('nexus-game-entry');if(arrival?.path===location.pathname&&Date.now()-arrival.time<8000)document.documentElement.classList.add('game-arrival')}catch{}
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target.closest('a[href]');if(!link||link.target==='_blank'||link.hasAttribute('download'))return;
    const url=new URL(link.href,location.href);if(url.origin!==location.origin||!/^\/games\/[a-z0-9]+\.html$/.test(url.pathname)||url.pathname===location.pathname)return;
    document.documentElement.classList.add('game-departure');
    const card=link.closest('.game-card');card?.classList.add('game-opening');
    try{sessionStorage.setItem('nexus-game-entry',JSON.stringify({path:url.pathname,time:Date.now()}))}catch{}
    setTimeout(()=>{document.documentElement.classList.remove('game-departure');card?.classList.remove('game-opening')},1400);
  });
  window.addEventListener('pageshow',()=>{document.documentElement.classList.remove('game-departure');document.querySelectorAll('.game-opening').forEach(card=>card.classList.remove('game-opening'))});
  const warmed=new Set();
  function warm(link){
    if(!link||link.target==='_blank'||link.hasAttribute('download')||navigator.connection?.saveData||/^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType||''))return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.pathname===location.pathname||!url.pathname.endsWith('.html')||warmed.has(url.pathname))return;
    warmed.add(url.pathname);const hint=document.createElement('link');hint.rel='prefetch';hint.as='document';hint.href=url.pathname;document.head.append(hint);
  }
  document.addEventListener('pointerover',e=>warm(e.target.closest?.('a[href]')),{passive:true});
  document.addEventListener('focusin',e=>warm(e.target.closest?.('a[href]')));
  document.addEventListener('touchstart',e=>warm(e.target.closest?.('a[href]')),{passive:true});
})();

;
/* scroll-motion.js */
(() => {
  'use strict';
  const main=document.querySelector('main');if(!main)return;
  const selector='.hero-copy,.hero-bottom,.page-heading,.section-top,.ticker,.catalog-heading,.library-toolbar,.library-note,.game-card,.event-card,.event-controls,.event-snapshot,.event-editorial-note,.event-board-note,.journey-grid>article,.video-card,.video-grid>article,.rank-toolbar,.rank-layout,.rank-footnote,.glossary>div:first-child,.glossary-list>details,.challenge-copy,.reaction-panel,.reaction,.personal-best,.about>div,.about>.brand-mark,.about>.button,.guide-panel>h3,.guide-panel>p,.guide-panel>ul,.learning-step,.quick-facts>div,.practice-box,.training-intro,.training-section-heading,.profile-fields,.profile-privacy,.training-small,.watch-card,.guide-download,.source-links,.checked-note,.platform-destination,.catalog-update-note,.feed-hero,.feed-post,.feed-panel,.friends-toolbar,.auth-card:not(.chat-room):not(.chat-inbox)';
  const native=CSS.supports('animation-timeline: view()');
  const observer=native?null:new IntersectionObserver(entries=>entries.forEach(entry=>{entry.target.dataset.scrollSide=entry.boundingClientRect.top<0?'above':'below';entry.target.classList.toggle('scroll-in-view',entry.isIntersecting)}),{threshold:0,rootMargin:'-12px 0px'});
  function attach(root){const elements=[...(root.matches?.(selector)?[root]:[]),...root.querySelectorAll(selector)];elements.forEach(element=>{if(element.classList.contains('scroll-reveal')||element.parentElement.closest('.scroll-reveal'))return;element.classList.add('scroll-reveal');if(observer){const rect=element.getBoundingClientRect();element.classList.toggle('scroll-in-view',rect.bottom>12&&rect.top<innerHeight-12);observer.observe(element)}})}
  attach(main);
  // Catalog filters and game tabs create new content after initial load.
  new MutationObserver(records=>records.forEach(record=>{record.removedNodes.forEach(node=>{if(node.nodeType===1){observer?.unobserve(node);node.querySelectorAll('.scroll-reveal').forEach(element=>observer?.unobserve(element))}});record.addedNodes.forEach(node=>{if(node.nodeType===1)attach(node)})})).observe(main,{childList:true,subtree:true});
})();

;
/* locale-base.js */
window.NEXUS_LOCALES={"languages":[["en","English"],["hi","हिन्दी"],["ta","தமிழ்"],["te","తెలుగు"],["kn","ಕನ್ನಡ"],["ml","മലയാളം"]],"rows":[],"quickStart":{},"fullUrl":"/locales.js?v=d2e3b710e866"};
;
/* i18n.js */
(() => {
  'use strict';
  const data=window.NEXUS_LOCALES;if(!data)return;
  const codes=data.languages.map(([code])=>code),sources=new WeakMap(),attributeSources=new WeakMap();
  let language='en';try{const saved=localStorage.getItem('nexus-language');if(codes.includes(saved))language=saved}catch{}
  const dictionaries=Object.fromEntries(codes.map((code,index)=>[code,new Map(data.rows.map(row=>[row[0].toLowerCase(),row[index]]))]));
  let translationsReady=data.rows.length>0,translationLoad=null,applyRequest=0;
  function loadTranslations(){if(translationsReady)return Promise.resolve();if(!translationLoad)translationLoad=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=data.fullUrl||'/locales.js';script.onload=()=>{Object.assign(data,window.NEXUS_LOCALES);codes.forEach((code,index)=>dictionaries[code]=new Map(data.rows.map(row=>[row[0].toLowerCase(),row[index]])));translationsReady=true;resolve()};script.onerror=()=>{script.remove();translationLoad=null;reject(Error('Unable to load languages. Please try again.'))};document.head.append(script)});return translationLoad}
  const patterns=[[/^(\d+) games found$/,'{n} games found'],[/^(\d+) games? · Beginner guides$/,'{n} games · Beginner guides'],[/^(\d+) of (\d+) completed$/,'{n} of {total} completed'],[/^TIER (\d+) OF (\d+)$/,'TIER {n} OF {total}'],[/^(\d+) minutes$/,'{n} minutes']];
  function t(source){if(language==='en')return source;const normalized=source.replace(/\s+/g,' ').trim(),direct=dictionaries[language].get(normalized.toLowerCase());if(direct)return direct;for(const [pattern,key] of patterns){const match=normalized.match(pattern);if(match)return dictionaries[language].get(key.toLowerCase()).replace('{n}',match[1]).replace('{total}',match[2]||'')}
    const game=window.NEXUS_GAMES?.find(game=>game.description===normalized);if(game)return data.quickStart[game.id]?.[codes.indexOf(language)]||source;
    return source;
  }
  const ignored='script,style,noscript,svg,textarea,[data-no-translate],.language-switcher';
  function translateText(node){if(!node.parentElement||node.parentElement.closest(ignored)||!node.nodeValue.trim())return;let record=sources.get(node);if(!record||node.nodeValue!==record.last)record={source:node.nodeValue,last:node.nodeValue};const leading=record.source.match(/^\s*/)[0],trailing=record.source.match(/\s*$/)[0];const next=leading+t(record.source.trim())+trailing;if(node.nodeValue!==next)node.nodeValue=next;record.last=next;sources.set(node,record)}
  function translateAttributes(element){if(element.closest(ignored))return;let records=attributeSources.get(element);if(!records){records={};attributeSources.set(element,records)}for(const attr of ['placeholder','aria-label','title']){if(!element.hasAttribute(attr))continue;const value=element.getAttribute(attr);let record=records[attr];if(!record||value!==record.last)record={source:value,last:value};const next=t(record.source);if(value!==next)element.setAttribute(attr,next);record.last=next;records[attr]=record}}
  function translate(root){if(root.nodeType===3){translateText(root);return}if(root.nodeType!==1||root.closest(ignored))return;translateAttributes(root);const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())translateText(walker.currentNode);root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(translateAttributes)}
  const header=document.querySelector('.header');if(!header)return;
  const chooser=document.createElement('div');chooser.className='language-switcher';chooser.dataset.noTranslate='';
  const englishNames=['English','Hindi','Tamil','Telugu','Kannada','Malayalam'];
  chooser.innerHTML='<button type="button" id="site-language" class="language-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="language-options"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span class="language-label"></span><span class="language-chevron" aria-hidden="true">⌄</span></button><div class="language-popover" id="language-options" role="menu" aria-labelledby="language-menu-title" hidden><div id="language-menu-title" class="language-popup-title"></div><div class="language-option-grid" role="none">'+data.languages.map(([code,name],i)=>`<button type="button" role="menuitemradio" aria-checked="false" tabindex="-1" class="language-option" data-language="${code}"><span lang="${code}">${name}</span><small lang="en">${englishNames[i]}</small><span class="language-check" aria-hidden="true">✓</span></button>`).join('')+'</div></div>';
  header.insertBefore(chooser,header.querySelector('.color-menu'));
  const trigger=chooser.querySelector('.language-trigger'),menu=chooser.querySelector('.language-popover'),options=[...chooser.querySelectorAll('[data-language]')];
  function positionMenu(){const rect=chooser.getBoundingClientRect(),width=Math.min(360,innerWidth-32);menu.style.width=width+'px';menu.style.maxHeight=Math.max(160,innerHeight-rect.bottom-30)+'px';menu.style.left=(Math.max(16,Math.min(rect.right-width,innerWidth-width-16))-rect.left)+'px'}
  function closeMenu(focus=false){menu.hidden=true;trigger.setAttribute('aria-expanded','false');chooser.classList.remove('is-open');if(focus)trigger.focus({preventScroll:true})}
  function openMenu(){document.querySelectorAll('.color-menu[open]').forEach(control=>control.open=false);menu.hidden=false;positionMenu();trigger.setAttribute('aria-expanded','true');chooser.classList.add('is-open');options.find(option=>option.dataset.language===language)?.focus({preventScroll:true})}
  trigger.addEventListener('click',()=>menu.hidden?openMenu():closeMenu());
  menu.addEventListener('pointerdown',event=>{if(event.button===0&&event.target.closest('[data-language]'))event.preventDefault()});
  trigger.addEventListener('keydown',event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();openMenu()}});
  menu.addEventListener('keydown',event=>{const index=options.indexOf(document.activeElement);let next=null;if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%options.length;if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(index-1+options.length)%options.length;if(event.key==='Home')next=0;if(event.key==='End')next=options.length-1;if(next!==null){event.preventDefault();options[next].focus()}if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeMenu(true)}if(event.key==='Tab')closeMenu()});
  // Focusout can fire before a touch-generated click, reopening the trigger.
  // Close only once focus actually arrives outside the complete chooser.
  document.addEventListener('focusin',event=>{if(!chooser.contains(event.target))closeMenu()});
  document.addEventListener('click',event=>{if(!chooser.contains(event.target))closeMenu()});
  window.addEventListener('resize',()=>{if(!menu.hidden)positionMenu()},{passive:true});
  let selectionTimer=0;
  options.forEach(option=>option.addEventListener('click',()=>{apply(option.dataset.language,true);closeMenu(true);clearTimeout(selectionTimer);chooser.classList.remove('is-selected');void trigger.offsetWidth;chooser.classList.add('is-selected');selectionTimer=setTimeout(()=>chooser.classList.remove('is-selected'),700)}));
  const notice=document.createElement('p');notice.className='language-notice wrap';notice.dataset.noTranslate='';document.querySelector('main')?.prepend(notice);
  const status=document.createElement('span');status.className='sr-only';status.dataset.noTranslate='';status.setAttribute('role','status');chooser.append(status);
  const guide=document.querySelector('#panel-overview');let quickStart=null;
  if(guide&&document.body.dataset.game){quickStart=document.createElement('aside');quickStart.className='localized-quickstart';quickStart.dataset.noTranslate='';guide.prepend(quickStart)}
  function updateChrome(){document.documentElement.lang=language;document.documentElement.classList.toggle('localized',language!=='en');const name=data.languages.find(([code])=>code===language)[1];trigger.setAttribute('aria-label',t('Language')+': '+name);chooser.querySelector('.language-label').textContent=name;chooser.querySelector('.language-label').lang=language;chooser.querySelector('.language-popup-title').textContent=t('Choose your language');options.forEach(option=>option.setAttribute('aria-checked',String(option.dataset.language===language)));notice.hidden=language==='en';notice.textContent=t('Interface translated. Detailed guides and publisher announcements may remain in English.');if(quickStart){quickStart.hidden=language==='en';quickStart.replaceChildren();if(language!=='en'){const heading=document.createElement('strong'),body=document.createElement('p');heading.textContent=t('Quick start');body.textContent=data.quickStart[document.body.dataset.game]?.[codes.indexOf(language)]||'';quickStart.append(heading,body)}}}
  const pending=new Set();let frame=0;
  const observer=new MutationObserver(records=>{for(const record of records){if(record.target.nodeType===1&&record.target.closest(ignored))continue;if(record.target.nodeType===3&&record.target.parentElement?.closest(ignored))continue;if(record.type==='childList')record.addedNodes.forEach(node=>pending.add(node));else pending.add(record.target)}if(pending.size&&!frame)frame=requestAnimationFrame(flush)});
  const observe=()=>{if(language!=='en')observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']})};
  function flush(){frame=0;observer.disconnect();pending.forEach(translate);pending.clear();observe()}
  async function apply(next,save){if(!codes.includes(next))return;const request=++applyRequest;if(next!=='en'&&!translationsReady){trigger.setAttribute('aria-busy','true');try{await loadTranslations()}catch(error){status.textContent=error.message;return}finally{trigger.removeAttribute('aria-busy')}}if(request!==applyRequest)return;observer.disconnect();const previous=language;language=next;updateChrome();if(language!=='en'||previous!=='en')translate(document.body);if(save){try{localStorage.setItem('nexus-language',language)}catch{}status.textContent=t('Language saved on this device.')}observe()}
  apply(language,false);
  window.addEventListener('storage',event=>{if(event.key==='nexus-language')apply(event.newValue||'en',false)});
  window.NexusI18n={t,get language(){return language}};
})();

;
/* auth.js */
(() => {
  'use strict';
  const q=selector=>document.querySelector(selector),page=document.body.dataset.accountPage;
  const nav=q('.header>.button');let navLabel=null;if(nav){nav.href='/auth.html';nav.classList.add('account-nav');nav.innerHTML='<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg><span class="account-nav-label">Sign in</span>';navLabel=nav.querySelector('.account-nav-label');}
  async function api(action,body){let response;try{response=await fetch('/api/auth/'+action,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)})}catch{throw Error('Unable to reach sign-in. Check your connection and try again.')}
    const data=await response.json().catch(()=>({error:'The sign-in service did not respond. Please try again.'}));if(!response.ok){const error=Error(data.error||'Unable to complete this action.');error.status=response.status;throw error}return data;
  }
  function message(element,text,error=false){if(!element)return;element.hidden=!text;element.textContent=text;element.classList.toggle('is-error',error)}
  function headerUser(user){if(nav){nav.href=user?'/account.html':'/auth.html';navLabel.textContent=user?'My account':'Sign in'}}
  function nextPage(params,user,signup=false){const next=params.get('next');if(['feed','friends','chats','player'].includes(next)){const target=new URL('/'+next+'.html',location.origin),id=params.get(next==='player'?'player':'friend');if((next==='player'||next==='chats')&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id||''))target.searchParams.set(next==='player'?'id':'friend',id);return target.pathname+target.search}return !signup&&params.has('admin')&&user.role==='admin'?'/admin.html':'/account.html'}
  async function submit(form,action,status,success){if(form.dataset.busy)return;const values=Object.fromEntries(new FormData(form));if('confirmation' in values&&values.password!==values.confirmation){message(status,'The passwords do not match.',true);return}delete values.confirmation;form.dataset.busy='true';const buttons=[...form.querySelectorAll('button')];buttons.forEach(button=>button.disabled=true);form.setAttribute('aria-busy','true');message(status,'Please wait…');try{const result=await api(action,values);form.querySelectorAll('input[type=password]').forEach(input=>input.value='');message(status,result.message||'Signed in. Opening your account…');await success?.(result)}catch(error){message(status,error.message,true)}finally{delete form.dataset.busy;form.removeAttribute('aria-busy');buttons.forEach(button=>button.disabled=false)}}
  if(page==='auth'){
    const status=q('#auth-status'),params=new URLSearchParams(location.search);let mode='login';
    const labels={login:['Good to see you.','Sign in with your email and password. No OTP needed.'],signup:['Make yourself at home.','Create your account and start playing. Verify your email later if you choose.'],resend:['Verify your email.','For older accounts still awaiting a confirmation link.'],forgot:['Reset your password.','We’ll email you a link to choose a new password.']};
    function choose(next){mode=next;q('.auth-new-player').hidden=mode!=='login';for(const value of ['login','signup','forgot','resend'])q('#auth-'+value).hidden=value!==mode;q('#auth-heading').textContent=labels[mode][0];q('#auth-description').textContent=params.has('admin')&&mode==='login'?'Use the verified account reserved for the Nexus administrator.':labels[mode][1];q('.auth-tabs').hidden=!['login','signup'].includes(mode);document.querySelectorAll('.auth-tabs [data-auth-mode]').forEach(button=>{const active=button.dataset.authMode===mode;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1});message(status,'')}
    document.querySelectorAll('[data-auth-mode]').forEach(button=>button.addEventListener('click',()=>{if(['resend','forgot'].includes(button.dataset.authMode))q('#auth-'+button.dataset.authMode+' input[name=email]').value=q('#auth-login input[name=email]').value;choose(button.dataset.authMode)}));
    q('.auth-tabs').addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();choose(event.key==='Home'?'login':event.key==='End'?'signup':mode==='login'?'signup':'login');q('#auth-'+mode+'-tab').focus()}});
    q('#auth-login').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'login',status,result=>{headerUser(result.user);location.assign(nextPage(params,result.user))})});
    q('#auth-signup').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'signup',status,result=>{if(result.user){headerUser(result.user);location.assign(nextPage(params,result.user,true))}else{q('#auth-resend input[name=email]').value=q('#auth-signup input[name=email]').value;choose('resend');message(status,result.message)}})});
    q('#auth-forgot').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'forgot',status)});
    q('#auth-resend').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'resend',status)});
    choose(['signup','resend','forgot'].includes(params.get('mode'))?params.get('mode'):'login');
    if(params.has('error')){const recovery=params.get('error')==='recovery';choose(recovery?'forgot':'resend');message(status,recovery?'This reset link has expired, was already used, or was opened in another browser. Request a new reset link below, then open the newest email in this browser.':'This verification link is invalid or expired. Request a fresh link below and open it in this browser.',true)}
    api('config').then(config=>{if(!config.configured||!config.available||!config.emailEnabled){message(status,!config.configured?'Sign-in setup is not complete yet. Please try again later.':!config.available?'Nexus cannot connect to sign-in. The site administrator needs to check the Supabase connection.':'Email sign-in is currently unavailable. Please contact the site administrator.',true);document.querySelectorAll('.auth-submit').forEach(button=>button.disabled=true)}}).catch(error=>message(status,error.message,true));
  }
  window.NexusAccount={ready:(async()=>{
    try{
      const {user}=await api('session');headerUser(user);
      if(page==='reset'){
        const allowed=user&&(await api('recovery')).allowed;
        if(!allowed){message(q('#reset-status'),'Request a fresh password reset link, then open the newest email in the same browser.',true);q('#reset-request-link').hidden=false;return user}
        message(q('#reset-status'),'Choose a new password to finish resetting your account.');q('#reset-form').hidden=false;
        q('#reset-form').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'password',q('#reset-status'),()=>{q('#reset-form').hidden=true;q('#reset-complete').hidden=false})});
        q('#reset-form input').focus({preventScroll:true});
      }
      if(page==='account'){
        if(!user){message(q('#account-status'),'Sign in to view your account.');q('#account-login-link').hidden=false;return}
        q('#account-content').hidden=false;message(q('#account-status'),'');q('#account-name').textContent=user.name;q('#account-email').textContent=user.email;q('#account-role').textContent=user.role==='admin'?'Administrator':'Player';q('#admin-link').hidden=user.role!=='admin';
        q('#account-email-status').textContent=user.verified?'Verified':'Not verified — optional';q('#email-verification-form').hidden=user.verified;
        q('#email-verification-form').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'verify',q('#email-verification-status'))});
        const accountParams=new URLSearchParams(location.search);
        if(accountParams.has('verified')&&user.verified)message(q('#email-verification-status'),'Your email is verified.');
        if(accountParams.get('verification')==='failed')message(q('#email-verification-status'),'This link could not complete verification. Stay signed in and request a fresh link. Email delivery and verification setup must be available.',true);
        q('#sign-out').addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;try{await api('logout',{});location.replace('/auth.html')}catch(error){message(q('#account-status'),error.message,true);button.disabled=false}});
        q('#password-form').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'password',q('#password-status'))});
        if(accountParams.has('reset'))location.replace('/reset-password.html');
      }
      if(page==='admin'){
        const data=await api('admin');q('#admin-content').hidden=false;message(q('#admin-status'),'');q('#admin-name').textContent=data.user.name;q('#admin-email').textContent=data.user.email;
      }
      return user;
    }catch(error){if(page==='reset'){message(q('#reset-status'),error.message,true);q('#reset-request-link').hidden=false}if(page==='account'){message(q('#account-status'),error.message,true);q('#account-login-link').hidden=false}if(page==='admin'){message(q('#admin-status'),error.message,true);q('#admin-login-link').hidden=false}}
    return null;
  })()};
})();
