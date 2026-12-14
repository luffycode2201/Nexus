(() => {
  'use strict';
  const data=window.NEXUS_LOCALES;if(!data)return;
  const codes=data.languages.map(([code])=>code),sources=new WeakMap(),attributeSources=new WeakMap();
  let language='en';try{const saved=localStorage.getItem('nexus-language');if(codes.includes(saved))language=saved}catch{}
  const dictionaries=Object.fromEntries(codes.map((code,index)=>[code,new Map(data.rows.map(row=>[row[0].toLowerCase(),row[index]]))]));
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
  const observe=()=>observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']});
  function flush(){frame=0;observer.disconnect();pending.forEach(translate);pending.clear();observe()}
  function apply(next,save){if(!codes.includes(next))return;observer.disconnect();language=next;updateChrome();translate(document.body);if(save){try{localStorage.setItem('nexus-language',language)}catch{}status.textContent=t('Language saved on this device.')}observe()}
  apply(language,false);
  window.addEventListener('storage',event=>{if(event.key==='nexus-language')apply(event.newValue||'en',false)});
  window.NexusI18n={t,get language(){return language}};
})();
