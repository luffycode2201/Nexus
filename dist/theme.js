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
