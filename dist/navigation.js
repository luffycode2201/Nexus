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
