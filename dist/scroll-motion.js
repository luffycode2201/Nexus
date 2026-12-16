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
