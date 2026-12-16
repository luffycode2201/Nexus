(() => {
 'use strict';if(document.body.dataset.accountPage!=='player')return;const q=s=>document.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n},id=new URLSearchParams(location.search).get('id'),uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
 const note=(node,text,error=false)=>{node.textContent=text;node.hidden=!text;node.classList.toggle('is-error',error)};
 async function api(route,body){const r=await fetch('/api/social/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)}).catch(()=>{throw Error('Unable to reach this profile. Check your connection and try again.')});const data=await r.json().catch(()=>({error:'This profile is temporarily unavailable.'}));if(!r.ok)throw Error(data.error||'Unable to load player profile.');return data}
 window.NexusAccount.ready.then(async user=>{
  if(!uuid.test(id||'')){note(q('#player-status'),'Player profile not found.',true);return}
  if(!user){q('#player-signin').href='/auth.html?next=player&player='+encodeURIComponent(id);q('#player-signin').hidden=false;note(q('#player-status'),'Sign in to view player profiles and connect with the community.');return}
  let busy=false;
  function link(label,url){const a=el('a',url.startsWith('/chats.html')?'neon-nav-link':'button outline',label);a.href=url;q('#player-actions').append(a)}
  function action(label,route,player){const button=el('button','button primary',label);button.type='button';button.addEventListener('click',async()=>{if(busy)return;if(route==='remove'&&!confirm('Remove this player from your friends?'))return;busy=true;button.disabled=true;try{const data=await api(route,route==='request'?{username:player.username}:{requestId:player.request_id});await load();note(q('#player-action-status'),data.message)}catch(e){note(q('#player-action-status'),e.message,true)}finally{busy=false;button.disabled=false}});q('#player-actions').append(button)}
  async function load(){const {player}=await api('player?id='+encodeURIComponent(id));q('#player-content').hidden=false;note(q('#player-status'),'');q('#player-name').textContent=player.name;q('#player-handle').textContent=player.username?'@'+player.username:'This player hasn’t chosen a username yet.';q('#player-avatar').replaceChildren(player.avatar_id?window.NexusPictures.photo(player.avatar_id,'Profile picture of '+player.name,'profile-photo'):el('span','feed-avatar',player.name.slice(0,1).toUpperCase()));q('#player-actions').replaceChildren();
   const relationship=player.relationship;q('#player-relationship').textContent=relationship==='friend'?'You are friends.':relationship==='incoming'?'This player sent you a friend request.':relationship==='outgoing'?'Your friend request is pending.':relationship==='self'?'This is your community profile.':'Connect to build your squad.';
   if(relationship==='self')link('Edit my profile','/account.html#username-section');
   else if(relationship==='friend'){link('Message ↗','/chats.html?friend='+player.request_id);action('Remove friend','remove',player)}
   else if(relationship==='incoming'){action('Accept request','accept',player);action('Decline','decline',player)}
   else if(relationship==='outgoing')action('Cancel request','cancel',player);
   else if(!player.my_username)link('Choose your username to add friends','/account.html#username-section');
   else if(player.username)action('Add friend','request',player);
   else note(q('#player-action-status'),'This player needs to choose a username before receiving friend requests.');
   const posts=q('#player-posts');posts.replaceChildren();for(const post of player.posts||[]){const card=el('article','feed-post'),time=el('time','feed-time',new Date(post.created_at).toLocaleDateString()),text=el('p','feed-body',post.content),open=el('a','auth-back','Open community post ↗');time.dateTime=post.created_at;open.href='/feed.html?post='+post.id;card.append(time,text);if(post.image_id)card.append(window.NexusPictures.photo(post.image_id,'Gaming picture shared by '+player.name));card.append(open);posts.append(card)}note(q('#player-posts-status'),posts.children.length?'Latest published posts.':'No published community posts yet.');
  }
  try{await load()}catch(e){note(q('#player-status'),e.message,true)}
 });
})();
