(() => {
  'use strict';
  const model=document.querySelector('#controller'),scene=document.querySelector('#scene');if(!model||!scene)return;
  const feedback=document.querySelector('#controller-feedback'),readout=document.querySelector('#controller-angle');
  const autoButton=document.querySelector('#controller-auto'),spinButton=document.querySelector('#controller-spin'),resetButton=document.querySelector('#controller-reset');
  const experience=document.querySelector('#experience');
  let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;try{const saved=localStorage.getItem('nexus-motion');if(saved!==null)enabled=saved==='on'}catch{}
  let pitch=12,yaw=-16,roll=-6,automatic=enabled&&!matchMedia('(pointer:coarse)').matches,visible=false,frame=0,lastTime=0,lastDraw=0,drag=null,spin=null,lights=true;
  const reduced=()=>!enabled||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const normal=value=>((Math.round(value)%360)+360)%360;
  function say(message){feedback.textContent=message}
  function draw(){model.style.transform=`rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg)`;model.dataset.yaw=String(Math.round(yaw));model.dataset.pitch=String(Math.round(pitch));const degrees=normal(yaw);if(readout.textContent!==degrees+'°')readout.textContent=degrees+'°';const view=degrees>90&&degrees<270?'back':'front';if(scene.dataset.view!==view)scene.dataset.view=view}
  function updateControls(){autoButton.setAttribute('aria-pressed',String(automatic));autoButton.textContent=automatic?'Pause rotation':'Auto rotate';model.querySelectorAll('[data-control="auto"]').forEach(button=>button.setAttribute('aria-pressed',String(automatic)));experience.setAttribute('aria-pressed',String(automatic));experience.innerHTML=`<span class="play-icon">${automatic?'Ⅱ':'▶'}</span> ${automatic?'Pause 360° rotation':'Explore 360°'}`}
  function schedule(){if(frame||!visible||document.hidden||drag||reduced()||(!automatic&&!spin))return;frame=requestAnimationFrame(tick)}
  function tick(now){frame=0;if(now-lastDraw<32){schedule();return}lastDraw=now;const elapsed=lastTime?Math.min(now-lastTime,40):0;lastTime=now;
    if(spin){const progress=Math.min(1,(now-spin.time)/1500),eased=1-Math.pow(1-progress,3);yaw=spin.start+360*eased;if(progress===1){spin=null;say('360° spin complete. Drag to explore another angle.')}}else if(automatic)yaw+=elapsed*.024;
    draw();schedule();
  }
  function stopFrame(){cancelAnimationFrame(frame);frame=0;lastTime=0}
  function setAuto(value){automatic=value&&!reduced();spin=null;stopFrame();updateControls();schedule();say(automatic?'Automatic 360° rotation on. Drag to take control.':reduced()?'Motion is off. Use the directional buttons to inspect each side.':'Rotation paused. Drag left or right to turn the controller.')}
  function reset(){stopFrame();spin=null;automatic=false;pitch=12;yaw=-16;roll=-6;draw();updateControls();say('Front view restored. Drag to rotate or try a glowing button.')}
  function spinOnce(){automatic=false;stopFrame();updateControls();if(reduced()){yaw+=360;draw();say('360° turn selected. Motion is off.')}else{spin={time:performance.now(),start:yaw};schedule();say('Spinning through a full 360° view.')}}
  function turn(dx=0,dy=0,dz=0){automatic=false;spin=null;stopFrame();yaw+=dx;pitch+=dy;roll+=dz;draw();updateControls();say(`Controller turned to ${normal(yaw)}°. Use Home or Reset for the front view.`)}
  function cycleColor(direction){const buttons=[...document.querySelectorAll('.color-picker .swatch')];const selected=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');const next=(Math.max(selected,0)+direction+buttons.length)%buttons.length;buttons[next]?.click();say(`${buttons[next]?.getAttribute('aria-label')||'Neon color'} selected.`)}
  function flash(button){button.classList.remove('is-pressed');void button.offsetWidth;button.classList.add('is-pressed');setTimeout(()=>button.classList.remove('is-pressed'),230)}
  model.querySelectorAll('[data-control]').forEach(button=>button.addEventListener('click',()=>{flash(button);switch(button.dataset.control){case'spin':spinOnce();break;case'reset':reset();break;case'next-color':cycleColor(1);break;case'previous-color':cycleColor(-1);break;case'auto':setAuto(!automatic);break;case'glow':lights=!lights;model.classList.toggle('lights-off',!lights);button.setAttribute('aria-pressed',String(lights));say(lights?'Button glow on. It follows your neon theme.':'Button glow off. Press × to turn it back on.');break;case'left':turn(-30);break;case'right':turn(30);break;case'up':turn(0,-20);break;case'down':turn(0,20);break;case'tilt-left':turn(0,0,-15);break;case'tilt-right':turn(0,0,15);break;case'help':say('Drag to rotate. △ spins, ○ resets, □ changes color, × toggles glow, and N starts or pauses rotation.');break}}));
  model.addEventListener('pointerdown',event=>{if(event.target.closest('button')||event.button!==0)return;drag={id:event.pointerId,x:event.clientX,y:event.clientY,pitch,yaw,type:event.pointerType,moved:false};automatic=false;spin=null;stopFrame();updateControls();model.classList.add('is-dragging');if(event.pointerType!=='touch')model.setPointerCapture(event.pointerId)});
  model.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'&&automatic)setAuto(false)});
  model.addEventListener('focusin',()=>{if(automatic)setAuto(false)});
  model.addEventListener('pointermove',event=>{if(!drag||event.pointerId!==drag.id)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)<4)return;drag.moved=true;if(drag.type==='touch'&&Math.abs(dx)>Math.abs(dy)&&!model.hasPointerCapture(event.pointerId))model.setPointerCapture(event.pointerId);yaw=drag.yaw+dx*.75;pitch=drag.pitch+(drag.type==='touch'?0:-dy*.5);draw()});
  function release(event){if(!drag||event.pointerId!==drag.id)return;const moved=drag.moved;drag=null;model.classList.remove('is-dragging');if(model.hasPointerCapture(event.pointerId))model.releasePointerCapture(event.pointerId);if(moved)say(`View set to ${normal(yaw)}°. Drag again to keep rotating.`)}
  model.addEventListener('pointerup',release);model.addEventListener('pointercancel',release);model.addEventListener('lostpointercapture',event=>{if(drag?.id===event.pointerId){drag=null;model.classList.remove('is-dragging')}});
  scene.addEventListener('keydown',event=>{if(event.target.closest('button'))return;const keys={ArrowLeft:()=>turn(-30),ArrowRight:()=>turn(30),ArrowUp:()=>turn(0,-20),ArrowDown:()=>turn(0,20),Home:reset,' ':()=>setAuto(!automatic)};if(keys[event.key]){event.preventDefault();keys[event.key]()}});
  autoButton.addEventListener('click',()=>setAuto(!automatic));spinButton.addEventListener('click',spinOnce);resetButton.addEventListener('click',reset);experience.addEventListener('click',()=>{setAuto(!automatic);scene.focus({preventScroll:true})});
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule();else stopFrame()},{threshold:.08}).observe(scene);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFrame();else schedule()});
  function setMotion(value){enabled=value;if(!enabled){automatic=false;spin=null;stopFrame();updateControls()}else schedule()}
  window.NexusController={setMotion};draw();updateControls();schedule();
})();
