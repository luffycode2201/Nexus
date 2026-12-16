(() => {
 'use strict';
 window.NexusChatAttachments=function(form,input){
  const files=document.querySelector('#chat-picture'),preview=document.querySelector('#chat-picture-preview'),image=preview.querySelector('img'),status=document.querySelector('#chat-picture-status'),remove=document.querySelector('#chat-picture-remove'),choose=document.querySelector('#chat-picture-choose'),drafts=new Map();let active=null,busy=false,serial=0,preparing=false;
  function render(){const draft=drafts.get(active);preview.hidden=!draft;if(draft)image.src=draft.url;else image.removeAttribute('src');status.textContent='';input.required=!draft;files.value=''}
  function clear(){serial++;preparing=false;drafts.delete(active);render()}
  choose.addEventListener('click',()=>{if(!busy)files.click()});remove.addEventListener('click',()=>{if(!busy)clear()});
  files.addEventListener('change',async()=>{const file=files.files[0];if(!file||busy)return;const request=++serial,id=active;preparing=true;status.textContent='Preparing picture…';choose.disabled=true;
   try{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)throw Error('Choose a JPEG, PNG or WebP picture up to 10 MB.');const bitmap=await createImageBitmap(file);let url;try{if(bitmap.width*bitmap.height>32000000)throw Error('Choose a picture up to 32 megapixels.');const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#121419';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);let quality=.84;do{url=canvas.toDataURL('image/jpeg',quality);quality-=.12}while(url.length>699075&&quality>.2);if(url.length>699075)throw Error('Choose a smaller or less detailed picture.')}finally{bitmap.close()}if(request!==serial||id!==active)return;drafts.set(id,{url,data:url.split(',')[1]});render();status.textContent='Picture ready. Add a caption or send it as it is.'}
   catch(e){if(request===serial)status.textContent=e.message}finally{if(request===serial){preparing=false;choose.disabled=busy}}
  });
  return {activate(id){serial++;preparing=false;active=id;render();choose.disabled=busy},get(){return drafts.get(active)},preparing(){return preparing},clear,lock(value){busy=value;choose.disabled=value;remove.disabled=value;files.disabled=value}};
 };
})();
