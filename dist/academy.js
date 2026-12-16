(() => {
  'use strict';
  const games=window.NEXUS_GAMES;
  const q=s=>document.querySelector(s);
  const all=s=>[...document.querySelectorAll(s)];
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const external=(url,label)=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
  const icons={mobile:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4m-3 14h2"/></svg>',pc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 22h8m-4-5v5M2 13h20"/></svg>'};
  let platform=document.body.dataset.platformPage||'all',openedGame=null,opener=null;
  const dialog=q('#guide-dialog');const standalone=document.body.dataset.game;const isModal=dialog?.tagName==='DIALOG';
  if(!dialog)return;
  let progress={};
  try{const stored=JSON.parse(localStorage.getItem('nexus-learning')||'{}');if(stored&&typeof stored==='object'&&!Array.isArray(stored))progress=stored}catch{}
  function saveProgress(){try{localStorage.setItem('nexus-learning',JSON.stringify(progress))}catch{}}
  function card(g){const href='/games/'+g.id+'.html';return `<article class="game-card" data-game="${g.id}" style="--game-color:${g.color}"><a class="game-cover" href="${href}" data-guide="${g.id}" aria-label="Open 3D ${escape(g.name)} game guide"><img src="/assets/${g.cover}" alt="${escape(g.fullName)} official artwork" width="600" height="340" loading="lazy" decoding="async"><div class="image-fallback" aria-hidden="true"></div><span class="platform-chip">${g.platform==='pc'?'PC':'MOBILE'}</span><div class="game-logo">${window.NexusFX.logoMarkup(g)}</div></a><div class="game-content"><span class="game-genre">${escape(g.genre)}</span><h4><a href="${href}">${escape(g.name)}</a></h4><p>${escape(g.description)}</p>${window.NexusEvents.preview(g.id)}<div class="card-actions"><a class="button" data-guide="${g.id}" href="${href}" aria-label="Read ${escape(g.name)} beginner guide">Beginner guide <span aria-hidden="true">+</span></a><a class="download-small" href="${escape(g.download)}" target="_blank" rel="noopener noreferrer">${escape(g.downloadLabel)}</a></div></div></article>`}
  function renderCatalog(){
    if(!q('#catalogs'))return;
    const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const term=normalize(q('#game-search').value.trim());
    const visible=games.filter(g=>(platform==='all'||g.platform===platform)&&[g.name,g.fullName,g.genre,g.platform].some(v=>normalize(v).includes(term)));
    q('#catalogs').innerHTML=['mobile','pc'].map(p=>{const group=visible.filter(g=>g.platform===p);return group.length?`<section class="catalog" aria-labelledby="${p}-title"><div class="catalog-heading"><span class="platform-symbol">${icons[p]}</span><h3 id="${p}-title">${p==='mobile'?'Mobile games':'PC games'}</h3><span>${group.length} ${group.length===1?'game':'games'} · Beginner guides</span></div><div class="catalog-grid">${group.map(card).join('')}</div></section>`:''}).join('');
    q('#empty-state').hidden=visible.length!==0;q('#search-status').textContent=`${visible.length} ${visible.length===1?'game':'games'} found`;
    window.NexusFX.attachCatalog();
    all('.game-cover>img').forEach(img=>img.addEventListener('error',()=>{img.hidden=true},{once:true}));
  }
  all('[data-platform]').forEach(b=>{const count=b.querySelector('span');if(count)count.textContent=String(games.filter(g=>b.dataset.platform==='all'||g.platform===b.dataset.platform).length).padStart(2,'0');b.addEventListener('click',()=>{platform=b.dataset.platform;all('[data-platform]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});renderCatalog()})});
  q('#game-search')?.addEventListener('input',renderCatalog);
  q('#clear-search')?.addEventListener('click',()=>{q('#game-search').value='';q('[data-platform="all"]')?.click();renderCatalog();q('#game-search').focus()});
  function rankList(g){return `<ol class="guide-ranks" aria-label="${escape(g.name)} ${g.rankKind==='mode-specific'?'progression information':'ranks, lowest to highest'}">${g.ranks.map(r=>`<li>${escape(r)}</li>`).join('')}</ol>`}
  function sources(items){return items.map(([label,url])=>external(url,label)).join('')}
  function updateProgress(){const g=openedGame;if(!g)return;const completed=g.steps.filter((_,i)=>progress[g.id]?.[i]===true).length;q('#learning-count').textContent=`${completed} of ${g.steps.length} completed`;q('#learning-progress').value=completed}
  function selectTab(name,focus=false){all('[data-tab]').forEach(b=>{const active=b.dataset.tab===name;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;q('#panel-'+b.dataset.tab).hidden=!active;if(active&&focus)b.focus()})}
  all('[data-tab]').forEach(b=>{b.addEventListener('click',()=>selectTab(b.dataset.tab));b.addEventListener('keydown',e=>{const tabs=all('[data-tab]');let i=tabs.indexOf(b);if(e.key==='ArrowRight')i=(i+1)%tabs.length;else if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;e.preventDefault();selectTab(tabs[i].dataset.tab,true)})});
  function openGuide(id,button=null,tab='overview'){
    const g=games.find(g=>g.id===id);if(!g||!dialog)return;openedGame=g;opener=button;
    q('#guide-title').textContent=g.fullName;q('#guide-intro').textContent=g.tagline;q('#guide-genre').textContent=`${g.platform==='pc'?'PC':'MOBILE'} / ${g.genre.toUpperCase()}`;
    window.NexusFX.mountScene(g);
    q('#guide-banner').style.backgroundImage=`url("/assets/${g.cover}")`;q('#guide-banner').dataset.game=g.id;q('#guide-logo').src='/assets/'+g.logo;q('#guide-logo').alt=g.fullName+' official logo';
    q('#panel-overview').innerHTML=`<p>${escape(g.overview)}</p><dl class="quick-facts"><div><dt>Your objective</dt><dd>${escape(g.objective)}</dd></div><div><dt>Where to start</dt><dd>${escape(g.startMode)}</dd></div></dl><h3 class="guide-subtitle">Get comfortable with the controls</h3><p class="controls-line">${escape(g.controls)}</p><div class="practice-box"><strong>Your first-session goal</strong><p>${escape(g.practice)}</p></div>`;
    q('#panel-basics').innerHTML=`<div class="guide-progress"><span>Your starter checklist</span><span id="learning-count"></span></div><progress id="learning-progress" max="${g.steps.length}" value="0" aria-label="Beginner checklist progress"></progress>${g.steps.map(([title,body],i)=>`<label class="learning-step"><input type="checkbox" data-step="${i}" ${progress[g.id]?.[i]===true?'checked':''}><span><strong>${escape(title)}</strong><small>${escape(body)}</small></span></label>`).join('')}<p class="checked-note">Checklist progress is saved on this device when browser storage is available.</p><h3 class="guide-subtitle">Common beginner mistakes</h3><ul class="mistake-list">${g.mistakes.map(t=>`<li>${escape(t)}</li>`).join('')}</ul><div class="practice-box"><strong>A small practice plan</strong><p>${escape(g.practice)}</p></div>`;
    q('#panel-ranks').innerHTML=`<div class="rank-mode-label">${escape(g.rankMode.toUpperCase())}${g.rankKind==='mode-specific'?'':' · LOWEST TO HIGHEST'}</div><p>${escape(g.rankSummary)}</p>${rankList(g)}<div class="source-links">${sources(g.rankSources)}</div><p class="rank-footnote">Learn in unranked first. Rank thresholds, promotion missions, and playlist availability can change. Check the current in-game season screen before you start your climb.</p>`;
    q('#guide-download-link').href=g.download;q('#guide-download-link').textContent=g.downloadLabel;q('#guide-official').href=g.official;q('#guide-store-note').textContent=g.note;
    q('#guide-alternative').innerHTML=g.alternative?`<a class="alt-download" href="${escape(g.alternative[1])}" target="_blank" rel="noopener noreferrer">${escape(g.alternative[0])}</a>`:'';
    q('#guide-sources').innerHTML=sources(g.sources);window.NexusEvents.renderGuide(g.id);window.NexusTraining.mount(g);
    all('[data-step]').forEach(box=>box.addEventListener('change',()=>{if(!progress[g.id]||typeof progress[g.id]!=='object')progress[g.id]={};progress[g.id][box.dataset.step]=box.checked;saveProgress();updateProgress()}));updateProgress();selectTab(tab);
    if(isModal){if(!dialog.open)dialog.showModal();window.NexusFX.open(dialog,button)}dialog.scrollTop=0;
    if(isModal)history.replaceState(null,'',`#guide/${g.id}`);
  }
  q('.dialog-close')?.addEventListener('click',()=>{window.NexusFX.stop();dialog.close()});
  dialog.addEventListener('click',e=>{if(!isModal||e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
  dialog.addEventListener('close',()=>{if(location.hash.startsWith('#guide/'))history.replaceState(null,'','#worlds');opener?.focus({preventScroll:true});openedGame=null});
  const rankSelect=q('#rank-game');if(rankSelect){rankSelect.innerHTML=games.filter(g=>!document.body.dataset.platformPage||g.platform===document.body.dataset.platformPage).map(g=>`<option value="${g.id}">${escape(g.name)}</option>`).join('');
  function selectRank(g,i){all('[data-rank]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rank)===i)));q('#selected-rank-level').textContent=`TIER ${i+1} OF ${g.ranks.length}`;q('#selected-rank-name').textContent=g.ranks[i];const ratio=i/Math.max(1,g.ranks.length-1);q('#selected-rank-tip').textContent=g.rankKind==='mode-specific'?'Open the selected mode’s progression panel and use the official reference below.':i===g.ranks.length-1?'The top of this ladder. Entry and leaderboard rules depend on the game and season.':ratio<.34?'Build the basics: comfortable controls, useful cover, and a clear understanding of the objective.':ratio<.7?'Build consistency: plan your movement, communicate clearly, and review decisions after each session.':'Refine teamwork: manage resources, adapt to opponents, and make calm decisions under pressure.';q('.rank-emblem').style.filter=`hue-rotate(${i*14}deg)`}
  function renderRanks(){const g=games.find(x=>x.id===rankSelect.value);q('#rank-mode').textContent=g.rankMode;q('#rank-summary').textContent=g.rankSummary;q('#rank-ladder').innerHTML=g.ranks.map((r,i)=>`<button data-rank="${i}" aria-pressed="false">${escape(r)}</button>`).join('');q('#rank-sources').innerHTML=sources(g.rankSources);all('[data-rank]').forEach(b=>b.addEventListener('click',()=>selectRank(g,Number(b.dataset.rank))));selectRank(g,0)}
  rankSelect.addEventListener('change',renderRanks);renderRanks();}renderCatalog();
  function readRoute(){const match=location.hash.match(/^#guide\/([a-z0-9]+)$/);if(match&&!standalone){location.replace('/games/'+match[1]+'.html')}else if(isModal&&dialog.open)dialog.close()}
  window.addEventListener('hashchange',readRoute);if(standalone)openGuide(standalone);else readRoute();
})();
