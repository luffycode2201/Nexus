const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {createSiteServer}=require('../server.cjs');
const {configuration,userView,ADMIN_EMAIL}=require('../lib/auth.cjs');
const user={id:'11111111-1111-4111-8111-111111111111',email:'player@example.test',email_confirmed_at:'2026-01-01T00:00:00Z',user_metadata:{display_name:'Player',role:'admin'}};
const admin={...user,id:'22222222-2222-4222-8222-222222222222',email:ADMIN_EMAIL};
const env={SUPABASE_URL:'https://project.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test',NEXUS_SITE_URL:'http://localhost:4173',NEXUS_ADMIN_USER_ID:admin.id};
function mockProvider(){const calls=[];const fetchImpl=async(url,options)=>{const path=new URL(url),body=options.body?JSON.parse(options.body):null;calls.push({url:path,options,body});if(path.pathname.endsWith('/token')){if(path.searchParams.get('grant_type')==='refresh_token')return Response.json({access_token:'user-access',refresh_token:'new-refresh',expires_in:3600});return Response.json({access_token:body.email===ADMIN_EMAIL?'admin-access':'user-access',refresh_token:'refresh-secret',expires_in:3600})}if(path.pathname.endsWith('/user')){if(options.headers.Authorization==='Bearer admin-access')return Response.json(admin);if(options.headers.Authorization==='Bearer user-access')return Response.json(user);return Response.json({error:'invalid token'},{status:401})}if(path.pathname.endsWith('/signup'))return Response.json({user});return Response.json({})};return {calls,fetchImpl}}
async function setup(t,options={}){const provider=mockProvider(),server=createSiteServer({env:options.env||env,fetchImpl:options.fetchImpl||provider.fetchImpl});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));const base='http://127.0.0.1:'+server.address().port;return {provider,request:(action,options={})=>fetch(base+'/api/auth/'+action,options),post:(action,body,headers={})=>fetch(base+'/api/auth/'+action,{method:'POST',headers:{Origin:(options.env||env).NEXUS_SITE_URL,'Content-Type':'application/json',...headers},body:JSON.stringify(body),redirect:'manual'})}}
test('only the verified configured email can be admin; metadata and a second ID pin cannot elevate users',()=>{const config=configuration(env);assert.equal(userView(user,config).role,'user');assert.equal(userView(admin,config).role,'admin');assert.throws(()=>userView({...admin,email_confirmed_at:null},config));assert.equal(userView(admin,{...config,adminId:user.id}).role,'user');assert.equal(configuration({...env,NEXUS_ADMIN_USER_ID:admin.id+','+user.id}),null);assert.equal(configuration({...env,SUPABASE_PUBLISHABLE_KEY:'sb_secret_do-not-use'}),null)});
test('login keeps credentials in HttpOnly cookies and excludes tokens from JSON',async t=>{const {post}=await setup(t);const response=await post('login',{email:user.email,password:'long-password',role:'admin'});assert.equal(response.status,200);const data=await response.json();assert.equal(data.user.role,'user');assert.equal(data.access_token,undefined);const headers=response.headers.getSetCookie();assert.equal(headers.length,2);for(const cookie of headers){assert.match(cookie,/HttpOnly/);assert.match(cookie,/SameSite=Lax/);assert.match(cookie,/Path=\//)}assert.match(response.headers.get('cache-control'),/no-store/)});
test('production cookies are host-only Secure cookies',async t=>{const {post}=await setup(t,{env:{...env,NEXUS_SITE_URL:'https://nexus.example'}});const response=await post('login',{email:user.email,password:'example'});assert.equal(response.status,200);for(const cookie of response.headers.getSetCookie()){assert.match(cookie,/^__Host-nexus-/);assert.match(cookie,/; Secure/);assert.doesNotMatch(cookie,/Domain=/)}});
test('admin endpoint rejects anonymous visitors, regular accounts and fabricated role cookies',async t=>{const {request}=await setup(t);assert.equal((await request('admin')).status,401);assert.equal((await request('admin',{headers:{Cookie:'nexus-access=user-access; nexus-role=admin'}})).status,403);assert.equal((await request('admin',{headers:{Cookie:'nexus-access=made-up; nexus-role=admin'}})).status,401);const response=await request('admin',{headers:{Cookie:'nexus-access=admin-access'}});assert.equal(response.status,200);const data=await response.json();assert.equal(data.policy.maximumAdmins,1);assert.equal(data.user.email,ADMIN_EMAIL)});
test('cross-site, missing-origin and oversized requests are rejected before authentication',async t=>{const {post,request,provider}=await setup(t);assert.equal((await post('login',{email:user.email,password:'example'},{Origin:'https://evil.example'})).status,403);assert.equal((await request('logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,403);assert.equal((await post('login',{payload:'x'.repeat(9000)})).status,413);assert.equal(provider.calls.length,0)});
test('confirmation-enabled signup sends no client role and uses a browser-bound PKCE challenge',async t=>{const {post,provider}=await setup(t);const response=await post('signup',{name:'தமிழ் Player',email:user.email,password:'a-good-long-password',role:'admin',user_metadata:{role:'admin'}});assert.equal(response.status,200);const call=provider.calls.find(c=>c.url.pathname.endsWith('/signup'));assert.deepEqual(call.body.data,{display_name:'தமிழ் Player'});assert.equal(call.body.role,undefined);assert.equal(call.body.code_challenge_method,'s256');const cookie=response.headers.getSetCookie().find(value=>value.startsWith('nexus-flow='));const flow=JSON.parse(decodeURIComponent(cookie.split(';')[0].slice('nexus-flow='.length)));assert.equal(createHash('sha256').update(flow.verifier).digest('base64url'),call.body.code_challenge);assert.match(call.url.searchParams.get('redirect_to'),/^http:\/\/localhost:4173\/api\/auth\/callback\?state=/);assert.ok(!response.headers.getSetCookie().some(value=>value.startsWith('nexus-access=')))});
test('callback rejects links from another browser and never exchanges their code',async t=>{const {request,provider}=await setup(t);const response=await request('callback?code=arbitrary&state=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',{redirect:'manual'});assert.equal(response.status,303);assert.equal(response.headers.get('location'),'/auth.html?error=recovery');assert.equal(provider.calls.length,0)});
test('valid recovery callback exchanges its PKCE code and creates a verified server session',async t=>{const {post,request,provider}=await setup(t);const start=await post('forgot',{email:user.email});const cookie=start.headers.getSetCookie().find(value=>value.startsWith('nexus-recovery-flow=')).split(';')[0];const flow=JSON.parse(decodeURIComponent(cookie.slice('nexus-recovery-flow='.length)));const response=await request('callback?code=valid-code&state='+flow.state,{headers:{Cookie:cookie},redirect:'manual'});assert.equal(response.status,303);assert.equal(response.headers.get('location'),'/reset-password.html');assert.ok(response.headers.getSetCookie().some(value=>value.startsWith('nexus-access=')&&value.includes('HttpOnly')));const call=provider.calls.find(call=>call.url.searchParams.get('grant_type')==='pkce');assert.deepEqual(call.body,{auth_code:'valid-code',code_verifier:flow.verifier})});
test('provider outages do not masquerade as successful authentication',async t=>{const {post}=await setup(t,{fetchImpl:async()=>Response.json({error:'unavailable'},{status:503})});const response=await post('login',{email:user.email,password:'example'});assert.equal(response.status,503);assert.equal(response.headers.getSetCookie().length,0)});
test('SSO identities cannot become a second admin through a matching email',()=>{assert.equal(userView({...admin,is_sso_user:true},configuration(env)).role,'user')});
test('invalid project keys are reported as a site connection problem, not a wrong password',async t=>{const {post,request}=await setup(t,{fetchImpl:async()=>Response.json({message:'Invalid API key'},{status:401})});const r=await post('login',{email:user.email,password:'example'});assert.equal(r.status,503);assert.match((await r.json()).error,/Supabase connection/);const data=await(await request('config')).json();assert.equal(data.configured,true);assert.equal(data.available,false);assert.ok(!JSON.stringify(data).includes(env.SUPABASE_PUBLISHABLE_KEY))});
test('email verification and bad credentials produce distinct actionable errors',async t=>{for(const code of ['email_not_confirmed','invalid_credentials']){const {post}=await setup(t,{fetchImpl:async()=>Response.json({error_code:code},{status:400})});const r=await post('login',{email:user.email,password:'example'});assert.equal(r.status,401);assert.match((await r.json()).error,code==='email_not_confirmed'?/Verify your email/:/email or password is incorrect/);assert.equal(r.headers.getSetCookie().length,0)}});
test('connection health checks are cached and never expose provider settings or credentials',async t=>{let calls=0;const {request}=await setup(t,{fetchImpl:async()=>{calls++;return Response.json({email:true,external:{github:true},secret:'do-not-expose'})}});for(let i=0;i<2;i++){const data=await(await request('config')).json();assert.deepEqual(data,{configured:true,available:true,emailEnabled:true,signupEnabled:true,immediateSignup:false,minPasswordLength:12})}assert.equal(calls,1)});
test('registration delivery and validation errors are not mistaken for wrong passwords',async t=>{for(const [code,status,pattern]of [['email_address_not_authorized',503,/email delivery/],['over_email_send_rate_limit',429,/email delivery.*limit/i],['weak_password',400,/stronger password/],['email_address_invalid',400,/valid email/]]){const {post}=await setup(t,{fetchImpl:async()=>Response.json({code},{status:400})});const r=await post('signup',{email:user.email,password:'long-password-example'});assert.equal(r.status,status);assert.match((await r.json()).error,pattern);assert.ok(!r.headers.getSetCookie().some(c=>c.startsWith('nexus-access=')))}});
test('resending verification creates a fresh browser-bound PKCE flow without exposing account existence',async t=>{const {post,provider}=await setup(t);const r=await post('resend',{email:user.email,role:'admin'});assert.equal(r.status,200);const cookie=r.headers.getSetCookie().find(c=>c.startsWith('nexus-flow=')),flow=JSON.parse(decodeURIComponent(cookie.split(';')[0].slice('nexus-flow='.length)));const call=provider.calls[0];assert.equal(call.body.type,'signup');assert.equal(call.body.email,user.email);assert.equal(call.body.code_challenge,createHash('sha256').update(flow.verifier).digest('base64url'));assert.equal(call.body.code_challenge_method,'s256');assert.equal(call.body.role,undefined);assert.match(call.url.searchParams.get('redirect_to'),/api\/auth\/callback\?state=/);assert.match((await r.json()).message,/If this address/);assert.equal((await post('resend',{email:user.email},{Origin:'https://evil.test'})).status,403)});
test('signup immediately uses a genuinely confirmed provider session when one is returned',async t=>{const provider=mockProvider();const {post}=await setup(t,{fetchImpl:async(url,options)=>url.includes('/signup')?Response.json({access_token:'user-access',refresh_token:'refresh-secret',expires_in:3600}):provider.fetchImpl(url,options)});const r=await post('signup',{email:user.email,password:'long-password-example'}),data=await r.json();assert.equal(r.status,200);assert.equal(data.verificationRequired,false);assert.equal(data.user.role,'user');assert.ok(r.headers.getSetCookie().some(c=>c.startsWith('nexus-access=')&&c.includes('HttpOnly')));assert.ok(!JSON.stringify(data).includes('user-access'))});
test('refresh rotation is shared by simultaneous requests and returns no token data',async t=>{const {request,provider}=await setup(t);const results=await Promise.all([request('session',{headers:{Cookie:'nexus-access=expired; nexus-refresh=old-refresh'}}),request('session',{headers:{Cookie:'nexus-access=expired; nexus-refresh=old-refresh'}})]);for(const response of results){assert.equal(response.status,200);const data=await response.json();assert.equal(data.user.role,'user');assert.equal(data.refresh_token,undefined);assert.match(response.headers.getSetCookie().join(';'),/new-refresh/)}assert.equal(provider.calls.filter(call=>call.url.searchParams.get('grant_type')==='refresh_token').length,1)});
test('logout revokes the upstream session and clears browser cookies',async t=>{const {post,provider}=await setup(t);const response=await post('logout',{}, {Cookie:'nexus-access=user-access'});assert.equal(response.status,200);assert.ok(provider.calls.some(call=>call.url.pathname.endsWith('/logout')&&call.url.searchParams.get('scope')==='local'));assert.ok(response.headers.getSetCookie().every(cookie=>cookie.includes('Max-Age=0')))});
test('brute-force attempts are bounded and invalid configuration fails closed',async t=>{const {post}=await setup(t);for(let i=0;i<12;i++)assert.equal((await post('login',{email:user.email,password:'example'})).status,200);assert.equal((await post('login',{email:user.email,password:'example'})).status,429);const other=await setup(t,{env:{}});assert.equal((await other.request('admin')).status,503);assert.equal((await (await other.request('config')).json()).configured,false)});

test('immediate signup omits incompatible PKCE fields and starts a normal unverified session',async t=>{
  const provider=mockProvider();const {post}=await setup(t,{fetchImpl:async(url,options)=>{
    if(url.endsWith('/settings'))return Response.json({mailer_autoconfirm:true});
    if(new URL(url).pathname.endsWith('/signup')){const body=JSON.parse(options.body);assert.equal(body.code_challenge,undefined);assert.equal(body.code_challenge_method,undefined);assert.equal(new URL(url).search,'');return Response.json({access_token:'user-access',refresh_token:'refresh-secret'})}
    return provider.fetchImpl(url,options);
  }});
  const r=await post('signup',{email:user.email,password:'long-password-example'}),data=await r.json();assert.equal(r.status,200);assert.equal(data.verificationRequired,false);assert.equal(data.user.verified,false);assert.ok(r.headers.getSetCookie().some(c=>c.startsWith('nexus-access=')));
});

test('auto-confirm and client metadata cannot fabricate ownership proof or admin access',()=>{
  const config=configuration(env);assert.equal(userView({...user,user_metadata:{email_verified:true,nexus_verified_email:user.email,nexus_email_verified_at:'2026-01-01'}},config).verified,false);
  const proven={...user,app_metadata:{nexus_verified_email:user.email,nexus_email_verified_at:'2026-01-01'}};
  assert.equal(userView(proven,config).verified,true);assert.equal(userView({...proven,email:'changed@example.test'},config).verified,false);
  assert.equal(userView({...admin,id:user.id},config).role,'user');
});

test('optional verification requires login, uses only the session email and binds its PKCE flow to the account',async t=>{
  const {post,provider}=await setup(t);assert.equal((await post('verify',{})).status,401);
  const r=await post('verify',{email:'attacker@example.test'},{Cookie:'nexus-access=user-access'});assert.equal(r.status,200);
  const call=provider.calls.find(c=>c.url.pathname.endsWith('/otp'));assert.equal(call.body.email,user.email);assert.equal(call.body.create_user,false);assert.equal(call.body.code_challenge_method,'s256');
  const flow=JSON.parse(decodeURIComponent(r.headers.getSetCookie().find(c=>c.startsWith('nexus-flow=')).split(';')[0].slice(11)));assert.equal(flow.userId,user.id);assert.equal(flow.email,user.email);assert.equal(flow.kind,'email-proof');
});

test('verification callback persists trusted proof and rejects a different signed-in account',async t=>{
  for(const switched of [false,true]){
    const provider=mockProvider();let writes=0;const {post,request}=await setup(t,{fetchImpl:async(url,options)=>{
      if(url.includes('/rpc/nexus_confirm_email_ownership')){writes++;return Response.json(true)}return provider.fetchImpl(url,options);
    }});
    const start=await post('verify',{}, {Cookie:'nexus-access=user-access'}),cookie=start.headers.getSetCookie().find(c=>c.startsWith('nexus-flow=')).split(';')[0],flow=JSON.parse(decodeURIComponent(cookie.slice(11)));
    const r=await request('callback?code=email-code&state='+flow.state,{redirect:'manual',headers:{Cookie:cookie+'; nexus-access='+(switched?'admin-access':'user-access')}});
    assert.equal(r.headers.get('location'),switched?'/account.html?verification=failed':'/account.html?verified=1');assert.equal(writes,switched?0:1);
  }
});

test('missing email delivery is explicit and does not remove a normal login session',async t=>{
  const provider=mockProvider();const {post}=await setup(t,{fetchImpl:async(url,options)=>url.includes('/otp?')?Response.json({code:'email_address_not_authorized'},{status:400}):provider.fetchImpl(url,options)});
  const r=await post('verify',{}, {Cookie:'nexus-access=user-access'});assert.equal(r.status,503);assert.match((await r.json()).error,/keep using your account/);assert.ok(!r.headers.getSetCookie().some(c=>/^nexus-(access|refresh)=/.test(c)));
  assert.equal((await post('login',{email:user.email,password:'normal-password'})).status,200);
});

test('password changes require the current password or fresh provider-authenticated email proof',async t=>{
  for(const method of ['password','recovery','magiclink','otp','stale','invalid']){
    const timestamp=Math.floor(Date.now()/1000)-(method==='stale'?3600:0),claims={sub:user.id,email:user.email,amr:[{method:method==='stale'?'recovery':method,timestamp}]};
    const token='test.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.test';let writes=0;
    const {post}=await setup(t,{fetchImpl:async(url,options)=>{
      if(url.endsWith('/user')){if(method==='invalid')return Response.json({code:'bad_jwt'},{status:401});if(options.method==='PUT')writes++;return Response.json(user)}return Response.json({});
    }});
    const r=await post('password',{password:'new-long-password'}, {Cookie:'nexus-access='+token});
    assert.equal(r.status,['recovery','magiclink'].includes(method)?200:method==='invalid'?401:403);assert.equal(writes,['recovery','magiclink'].includes(method)?1:0);
  }
  const {post,provider}=await setup(t);assert.equal((await post('password',{currentPassword:'known-password',password:'new-long-password'},{Cookie:'nexus-access=user-access'})).status,200);assert.ok(provider.calls.some(c=>c.url.searchParams.get('grant_type')==='password'));
});

test('missing, consumed and expired recovery links stay on password recovery instead of email verification',async t=>{
  const {request,provider}=await setup(t);
  for(const query of ['intent=recovery&code=expired&state=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa','intent=recovery&error=access_denied&error_code=otp_expired','code=old-link&state=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa']){
    const r=await request('callback?'+query,{redirect:'manual'});assert.equal(r.headers.get('location'),'/auth.html?error=recovery');
  }
  assert.equal(provider.calls.length,0);
  const upstream=mockProvider();const other=await setup(t,{fetchImpl:async(url,options)=>url.includes('grant_type=pkce')?Response.json({code:'flow_state_expired'},{status:400}):upstream.fetchImpl(url,options)});
  const start=await other.post('forgot',{email:user.email}),cookie=start.headers.getSetCookie().find(c=>c.startsWith('nexus-recovery-flow=')).split(';')[0],flow=JSON.parse(decodeURIComponent(cookie.slice(20)));
  const r=await other.request('callback?intent=recovery&code=expired&state='+flow.state,{redirect:'manual',headers:{Cookie:cookie}});
  assert.equal(r.headers.get('location'),'/auth.html?error=recovery');assert.equal(r.headers.getSetCookie().length,0);
});

test('email-verification requests cannot overwrite a pending password-reset verifier',async t=>{
  const {post,request,provider}=await setup(t),start=await post('forgot',{email:user.email}),recoveryCookie=start.headers.getSetCookie().find(c=>c.startsWith('nexus-recovery-flow=')).split(';')[0],flow=JSON.parse(decodeURIComponent(recoveryCookie.slice(20)));
  const verify=await post('verify',{}, {Cookie:'nexus-access=user-access'}),verifyCookie=verify.headers.getSetCookie().find(c=>c.startsWith('nexus-flow=')).split(';')[0];
  assert.match(provider.calls.find(c=>c.url.pathname.endsWith('/recover')).url.searchParams.get('redirect_to'),/&intent=recovery$/);
  const r=await request('callback?intent=recovery&code=valid&state='+flow.state,{redirect:'manual',headers:{Cookie:recoveryCookie+'; '+verifyCookie}});
  assert.equal(r.headers.get('location'),'/reset-password.html');assert.equal(provider.calls.find(c=>c.url.searchParams.get('grant_type')==='pkce').body.code_verifier,flow.verifier);
});

test('reset form eligibility requires fresh provider-verified recovery proof, not a URL flag or a normal login',async t=>{
  const ordinary=await setup(t);assert.deepEqual(await(await ordinary.request('recovery')).json(),{allowed:false});assert.deepEqual(await(await ordinary.request('recovery',{headers:{Cookie:'nexus-access=user-access'}})).json(),{allowed:false});
  const token='test.'+Buffer.from(JSON.stringify({sub:user.id,email:user.email,amr:[{method:'recovery',timestamp:Math.floor(Date.now()/1000)}]})).toString('base64url')+'.test';
  const valid=await setup(t,{fetchImpl:async()=>Response.json(user)});assert.deepEqual(await(await valid.request('recovery',{headers:{Cookie:'nexus-access='+token}})).json(),{allowed:true});
});
