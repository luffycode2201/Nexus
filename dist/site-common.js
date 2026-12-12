(() => {
  'use strict';
  const toggle=document.querySelector('#motion-toggle');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let saved=null;try{saved=localStorage.getItem('nexus-motion')}catch{}
  let enabled=saved===null?!preference.matches:saved==='on';
  function update(){document.body.classList.toggle('motion-off',!enabled);toggle.textContent=`Motion: ${enabled?'on':'off'}`;toggle.setAttribute('aria-pressed',String(!enabled))}
  if(toggle){update();toggle.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem('nexus-motion',enabled?'on':'off')}catch{}update()})}
  const year=document.querySelector('#year');if(year)year.textContent=new Date().getFullYear();
})();
