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
