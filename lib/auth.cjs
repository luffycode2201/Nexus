'use strict';
const {randomBytes,createHash,timingSafeEqual}=require('node:crypto');
const ADMIN_EMAIL='nithinkochutharayil@gmail.com';
const ADMIN_USER_ID='1a91188f-ff90-4d21-a4f4-ccc251453cee';
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
class AuthError extends Error{constructor(status,message){super(message);this.status=status}}
function configuration(env=process.env){
  try{
    const service=new URL(env.SUPABASE_URL||'');
    if(service.protocol!=='https:'||service.username||service.password||service.pathname!=='/')return null;
    const key=(env.SUPABASE_PUBLISHABLE_KEY||env.SUPABASE_ANON_KEY||'').trim();
    if(!key||key.startsWith('sb_secret_'))return null;
    if(!key.startsWith('sb_publishable_')){const payload=JSON.parse(Buffer.from(key.split('.')[1]||'','base64url'));if(payload.role!=='anon')return null}
    const origin=new URL(env.NEXUS_SITE_URL||'http://localhost:4173');
    if(origin.protocol!=='https:'&&!(origin.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(origin.hostname)))return null;
    if(origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)return null;
    if(env.VERCEL&&!env.NEXUS_SITE_URL)return null;
    if(env.NEXUS_ADMIN_USER_ID&&!UUID.test(env.NEXUS_ADMIN_USER_ID))return null;
    return {service:service.origin,key,origin:origin.origin,secure:origin.protocol==='https:',adminId:env.NEXUS_ADMIN_USER_ID||ADMIN_USER_ID};
  }catch{return null}
}
function userView(user,config){
  if(!user||!UUID.test(user.id||'')||typeof user.email!=='string'||!user.email_confirmed_at||user.is_anonymous||Date.parse(user.banned_until||'')>Date.now())throw new AuthError(401,'Please sign in with your email and password.');
  const email=user.email.trim().toLowerCase();
  const proof=user.app_metadata||{},verified=proof.nexus_verified_email===email&&Number.isFinite(Date.parse(proof.nexus_email_verified_at||''));
  return {id:user.id,email,name:String(user.user_metadata?.display_name||'Player').slice(0,60),role:email===ADMIN_EMAIL&&!user.is_sso_user&&config.adminId===user.id?'admin':'user',verified};
}
function cookies(req){const values={};for(const part of (req.headers.cookie||'').split(';')){const at=part.indexOf('=');if(at>0){const key=part.slice(0,at).trim();if(!(key in values))try{values[key]=decodeURIComponent(part.slice(at+1).trim())}catch{}}}return values}
function cookieName(config,name){return (config.secure?'__Host-':'')+'nexus-'+name}
function setCookie(res,config,name,value,maxAge){const previous=res.getHeader('Set-Cookie')||[];res.setHeader('Set-Cookie',[...(Array.isArray(previous)?previous:[previous]),`${cookieName(config,name)}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.max(0,Math.floor(maxAge))}${config.secure?'; Secure':''}`])}
function clearSession(res,config){for(const name of ['access','refresh','flow','recovery-flow'])setCookie(res,config,name,'',0)}
function setSession(res,config,tokens){
  if(typeof tokens.access_token!=='string'||typeof tokens.refresh_token!=='string'||tokens.access_token.length>6000||tokens.refresh_token.length>2000)throw new AuthError(502,'The sign-in service returned an invalid session.');
  setCookie(res,config,'access',tokens.access_token,Math.min(Number(tokens.expires_in)||3600,3600));
  setCookie(res,config,'refresh',tokens.refresh_token,60*60*24*7);
}
function send(res,status,payload){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(payload))}
async function readBody(req){
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw new AuthError(415,'Send this request as JSON.');
  if(Number(req.headers['content-length'])>8192)throw new AuthError(413,'This request is too large.');
  const chunks=[];let size=0;for await(const chunk of req){const bytes=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);size+=bytes.length;if(size>8192)throw new AuthError(413,'This request is too large.');chunks.push(bytes)}
  try{const result=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!result||typeof result!=='object'||Array.isArray(result))throw Error();return result}catch{throw new AuthError(400,'Please check the form and try again.')}
}
function emailInput(value){if(typeof value!=='string'||value.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(value.trim()))throw new AuthError(400,'Enter a valid email address.');return value.trim().toLowerCase()}
function passwordInput(value,creating=false){if(typeof value!=='string'||value.length>(creating?128:1024)||value.length<(creating?12:1))throw new AuthError(400,creating?'Use a password with 12–128 characters.':'Enter your password.');return value}
function sameOrigin(req,config){if(req.headers.origin!==config.origin||req.headers['sec-fetch-site']==='cross-site')throw new AuthError(403,'Open this form on Nexus and try again.')}
// Only inspect claims after the provider has authenticated this exact token via /user.
function freshEmailProof(session,now){try{const claims=JSON.parse(Buffer.from(session.token.split('.')[1],'base64url').toString());return claims.sub===session.user.id&&claims.email?.toLowerCase()===session.user.email&&Array.isArray(claims.amr)&&claims.amr.some(entry=>['magiclink','recovery'].includes(entry.method)&&Number.isFinite(entry.timestamp)&&entry.timestamp<=now/1000+30&&entry.timestamp>=now/1000-600)}catch{return false}}
function createAuthHandler({env=process.env,fetchImpl=fetch,now=()=>Date.now()}={}){
  const attempts=new Map(),refreshes=new Map();
  let health=null;
  function limit(req){
    const ip=env.VERCEL?String(req.headers['x-forwarded-for']||'unknown').split(',')[0].trim():req.socket?.remoteAddress||'unknown';
    const key=createHash('sha256').update(ip).digest('hex'),time=now();
    for(const [id,bucket] of attempts)if(time-bucket.start>=600000)attempts.delete(id);
    let bucket=attempts.get(key);if(!bucket){if(attempts.size>=4096)throw new AuthError(429,'Please wait a few minutes before trying again.');bucket={start:time,count:0};attempts.set(key,bucket)}
    if(++bucket.count>12)throw new AuthError(429,'Too many attempts. Please wait 10 minutes and try again.');
  }
  async function provider(config,path,{method='GET',body,token}={}){
    let response;try{response=await fetchImpl(config.service+'/auth/v1'+path,{method,headers:{apikey:config.key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(12000),redirect:'error'})}catch{throw new AuthError(503,'Sign-in is temporarily unavailable. Please try again shortly.')}
    let data={};try{data=await response.json()}catch{}
    if(!response.ok){
      const code=data.error_code||data.code;
      if(code==='email_address_not_authorized')throw new AuthError(503,'Registration emails cannot be sent to new users yet. The site administrator must configure the email delivery service.');
      if(code==='over_email_send_rate_limit')throw new AuthError(429,'Verification email delivery has reached its limit. Please try again later.');
      if(code==='email_address_invalid')throw new AuthError(400,'Enter a valid email address that can receive messages.');
      if(code==='weak_password')throw new AuthError(400,'Choose a stronger password with at least 12 characters.');
      if(['invalid_api_key','INVALID_API_KEY'].includes(code)||/^invalid api key\b/i.test(data.message||'')||/^no api key found/i.test(data.message||''))throw new AuthError(503,'Nexus cannot connect to sign-in. The site administrator needs to check the Supabase connection.');
      if(response.status===429)throw new AuthError(429,'Too many attempts. Please wait before trying again.');
      if(response.status>=500)throw new AuthError(503,'Sign-in is temporarily unavailable. Please try again shortly.');
      if(code==='email_not_confirmed')throw new AuthError(401,'Verify your email using the confirmation link before signing in. Check your inbox and spam folder.');
      if(code==='email_provider_disabled'||code==='signup_disabled')throw new AuthError(503,'Email sign-in or registration is currently unavailable. Please contact the site administrator.');
      throw new AuthError(401,'The email or password is incorrect. Check the spelling or use Forgot password.');
    }return data;
  }
  function connectionHealth(config){if(!health||now()-health.time>=30000){health={time:now(),promise:(async()=>{try{const settings=await provider(config,'/settings');return {available:true,emailEnabled:(settings.external?.email??settings.email)!==false,signupEnabled:settings.disable_signup!==true,immediateSignup:settings.mailer_autoconfirm===true}}catch{return {available:false,emailEnabled:false,signupEnabled:false,immediateSignup:false}}})()}}return health.promise}
  async function recordEmailProof(config,token){
    let response;try{response=await fetchImpl(config.service+'/rest/v1/rpc/nexus_confirm_email_ownership',{method:'POST',headers:{apikey:config.key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(12000),redirect:'error'})}catch{throw new AuthError(503,'Email verification could not be saved. Your account is still available.')}
    if(!response.ok)throw new AuthError(503,'Email verification setup is not complete. Your account is still available.');
    const saved=await response.json().catch(()=>null);if(saved!==true)throw new AuthError(403,'Email ownership could not be verified. Request a fresh link.');
  }
  async function getSession(req,res,config){
    const jar=cookies(req),access=jar[cookieName(config,'access')],refresh=jar[cookieName(config,'refresh')];
    if(access){try{return {user:userView(await provider(config,'/user',{token:access}),config),token:access}}catch(error){if(error.status!==401)throw error}}
    if(!refresh)return null;
    const key=createHash('sha256').update(refresh).digest('hex');
    try{
      let promise=refreshes.get(key);if(!promise){if(refreshes.size>=256)throw new AuthError(429,'Sign-in is busy. Please try again shortly.');promise=(async()=>{const tokens=await provider(config,'/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:refresh}});const user=userView(await provider(config,'/user',{token:tokens.access_token}),config);return {tokens,user}})();refreshes.set(key,promise);promise.finally(()=>{const timer=setTimeout(()=>refreshes.delete(key),5000);timer.unref?.()}).catch(()=>{})}
      const {tokens,user}=await promise;setSession(res,config,tokens);return {user,token:tokens.access_token};
    }catch(error){if(error.status!==401)throw error;clearSession(res,config);return null}
  }
  function startFlow(res,config,kind,identity={}){const verifier=randomBytes(48).toString('base64url'),state=randomBytes(24).toString('base64url');setCookie(res,config,kind==='recovery'?'recovery-flow':'flow',JSON.stringify({verifier,state,kind,...identity}),3600);return {code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'s256',redirect:config.origin+'/api/auth/callback?state='+state+'&intent='+kind}}
  const handleAuth=async function handleAuth(req,res){
    const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith('/api/auth/'))return false;
    res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Cookie');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Robots-Tag','noindex');
    const route=url.pathname.slice('/api/auth/'.length),config=configuration(env);let callbackKind='recovery';
    try{
      if(route==='config'&&req.method==='GET'){const state=config?await connectionHealth(config):{available:false,emailEnabled:false,signupEnabled:false};send(res,200,{configured:!!config,...state,minPasswordLength:12});return true}
      if(!config)throw new AuthError(503,'Account sign-in is not connected yet. Please try again after setup is complete.');
      if(route==='session'&&req.method==='GET'){const session=await getSession(req,res,config);send(res,200,{user:session?.user||null});return true}
      if(route==='recovery'&&req.method==='GET'){const session=await getSession(req,res,config);send(res,200,{allowed:!!session&&freshEmailProof(session,now())});return true}
      if(route==='admin'&&req.method==='GET'){const session=await getSession(req,res,config);if(!session)throw new AuthError(401,'Please sign in to continue.');if(session.user.role!=='admin')throw new AuthError(403,'This page is only available to the Nexus admin.');send(res,200,{user:session.user,policy:{maximumAdmins:1,signupRole:'user',adminEmail:ADMIN_EMAIL,provider:'Supabase Auth'}});return true}
      if(route==='callback'&&req.method==='GET'){
        const state=url.searchParams.get('state')||'',code=url.searchParams.get('code')||'';
        const jar=cookies(req),hint=url.searchParams.get('intent');let flow;
        callbackKind=['recovery','signup','email-proof'].includes(hint)?hint:'recovery';
        for(const name of (hint==='recovery'?['recovery-flow','flow']:hint?['flow']:['flow','recovery-flow'])){
          try{const candidate=JSON.parse(jar[cookieName(config,name)]);if(candidate.state===state){flow=candidate;flow.cookie=name;break}}catch{}
        }
        if(flow&&!hint)callbackKind=flow.kind;
        if(flow&&hint&&flow.kind!==hint)throw new AuthError(400,'This link does not match the requested account action.');
        if(!flow||typeof flow.state!=='string'||!/^[a-zA-Z0-9_-]{32}$/.test(state)||state.length!==flow.state.length||!timingSafeEqual(Buffer.from(state),Buffer.from(flow.state))||!code||code.length>1024)throw new AuthError(400,'This verification link is invalid or expired. Open it in the browser where you requested it.');
        const tokens=await provider(config,'/token?grant_type=pkce',{method:'POST',body:{auth_code:code,code_verifier:flow.verifier}});
        const user=userView(await provider(config,'/user',{token:tokens.access_token}),config);
        if(flow.kind==='email-proof'){
          const current=await getSession(req,res,config);
          if(!current||current.user.id!==flow.userId||current.user.email!==flow.email||user.id!==flow.userId||user.email!==flow.email)throw new AuthError(403,'Sign in to the account that requested this verification link.');
          await recordEmailProof(config,tokens.access_token);
        }
        setSession(res,config,tokens);setCookie(res,config,flow.cookie,'',0);res.writeHead(303,{Location:flow.kind==='recovery'?'/reset-password.html':flow.kind==='email-proof'?'/account.html?verified=1':'/account.html'});res.end();return true;
      }
      const allowed={login:'POST',signup:'POST',resend:'POST',verify:'POST',forgot:'POST',logout:'POST',password:'POST'};
      if(!allowed[route])throw new AuthError(404,'This account action was not found.');
      if(req.method!==allowed[route]){res.setHeader('Allow',allowed[route]);throw new AuthError(405,'This request method is not supported.')}
      sameOrigin(req,config);const body=await readBody(req);
      if(['login','signup','resend','verify','forgot'].includes(route))limit(req);
      if(route==='login'){
        const tokens=await provider(config,'/token?grant_type=password',{method:'POST',body:{email:emailInput(body.email),password:passwordInput(body.password)}});
        const user=userView(await provider(config,'/user',{token:tokens.access_token}),config);setSession(res,config,tokens);send(res,200,{user});
      }else if(route==='signup'){
        const email=emailInput(body.email),password=passwordInput(body.password,true),name=String(body.name||'Player').trim().slice(0,60)||'Player',state=await connectionHealth(config),flow=state.immediateSignup?null:startFlow(res,config,'signup');
        const result=await provider(config,'/signup'+(flow?'?redirect_to='+encodeURIComponent(flow.redirect):''),{method:'POST',body:{email,password,data:{display_name:name},...(flow?{code_challenge:flow.code_challenge,code_challenge_method:flow.code_challenge_method}:{})}});
        if(result.access_token){const user=userView(await provider(config,'/user',{token:result.access_token}),config);setSession(res,config,result);setCookie(res,config,'flow','',0);send(res,200,{user,verificationRequired:false,message:'Your account is ready. Opening your player space…'})}
        else send(res,200,{verificationRequired:true,message:'Check your inbox and spam folder for the verification link. Open it in this browser to finish creating your account. Already registered? Sign in or request a fresh link.'});
      }else if(route==='verify'){
        const session=await getSession(req,res,config);if(!session)throw new AuthError(401,'Sign in to verify your email.');
        if(session.user.verified){send(res,200,{message:'Your email is already verified.'});return true}
        const flow=startFlow(res,config,'email-proof',{userId:session.user.id,email:session.user.email});
        try{await provider(config,'/otp?redirect_to='+encodeURIComponent(flow.redirect),{method:'POST',body:{email:session.user.email,create_user:false,code_challenge:flow.code_challenge,code_challenge_method:flow.code_challenge_method}})}catch(error){if(error.status===503)throw new AuthError(503,'Email verification is not available yet. You can keep using your account; the site administrator needs to finish email delivery setup.');throw error}
        send(res,200,{message:'A verification link has been sent to '+session.user.email+'. Open it in this browser while signed in. You can keep using Nexus in the meantime.'});
      }else if(route==='resend'){
        const email=emailInput(body.email),flow=startFlow(res,config,'signup');
        await provider(config,'/resend?redirect_to='+encodeURIComponent(flow.redirect),{method:'POST',body:{type:'signup',email,code_challenge:flow.code_challenge,code_challenge_method:flow.code_challenge_method}});
        send(res,200,{message:'If this address has an account awaiting verification, a fresh link is on its way. Check your inbox and spam folder, then open the link in this browser.'});
      }else if(route==='forgot'){
        const email=emailInput(body.email),flow=startFlow(res,config,'recovery');
        try{await provider(config,'/recover?redirect_to='+encodeURIComponent(flow.redirect),{method:'POST',body:{email,code_challenge:flow.code_challenge,code_challenge_method:flow.code_challenge_method}})}catch(error){if(error.status!==401)throw error}
        send(res,200,{message:'If this email has an account, a reset link is on its way. Open it in this browser.'});
      }else if(route==='password'){
        const session=await getSession(req,res,config);if(!session)throw new AuthError(401,'Please sign in or open a fresh password reset link.');
        limit(req);const password=passwordInput(body.password,true);let passwordToken=session.token,freshTokens=null;
        if(body.currentPassword){
          const check=await provider(config,'/token?grant_type=password',{method:'POST',body:{email:session.user.email,password:passwordInput(body.currentPassword)}});
          const identity=userView(await provider(config,'/user',{token:check.access_token}),config);if(identity.id!==session.user.id)throw new AuthError(403,'Please sign in again.');passwordToken=check.access_token;freshTokens=check;
        }else if(!freshEmailProof(session,now()))throw new AuthError(403,'Enter your current password, or open a fresh verification link from Forgot password.');
        await provider(config,'/user',{method:'PUT',token:passwordToken,body:{password}});if(freshTokens)setSession(res,config,freshTokens);send(res,200,{message:'Your password has been updated.'});
      }else if(route==='logout'){
        let revoked=true;try{const session=await getSession(req,res,config);if(session)await provider(config,'/logout?scope=local',{method:'POST',token:session.token,body:{}})}catch{revoked=false}clearSession(res,config);send(res,200,{user:null,message:revoked?'You have signed out.':'Signed out of this browser. The sign-in service could not confirm session revocation.'});
      }
    }catch(error){if(route==='callback'){res.writeHead(303,{Location:callbackKind==='email-proof'?'/account.html?verification=failed':'/auth.html?error='+(callbackKind==='signup'?'verification':'recovery')});res.end()}else send(res,error instanceof AuthError?error.status:500,{error:error instanceof AuthError?error.message:'Unable to complete this account action. Please try again.'})}
    return true;
  };
  handleAuth.session=(req,res)=>{const config=configuration(env);if(!config)throw new AuthError(503,'Account sign-in is not connected yet.');return getSession(req,res,config)};
  return handleAuth;
}
module.exports={createAuthHandler,configuration,userView,ADMIN_EMAIL,ADMIN_USER_ID,AuthError,readBody,sameOrigin};
