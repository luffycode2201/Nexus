'use strict';
const {createAuthHandler,configuration,AuthError,sameOrigin,readBody}=require('./auth.cjs');
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
function username(value){if(typeof value!=='string')throw new AuthError(400,'Enter a username.');const name=value.trim().toLowerCase();if(!/^[a-z][a-z0-9_]{2,19}$/.test(name))throw new AuthError(400,'Use 3–20 letters, numbers or underscores, starting with a letter.');return name}
function cursor(value){if(!value)return null;try{if(value.length>300)throw Error();const result=JSON.parse(Buffer.from(value,'base64url'));if(!UUID.test(result.id)||typeof result.time!=='string'||!Number.isFinite(Date.parse(result.time)))throw Error();return result}catch{throw new AuthError(400,'Refresh your friends list and try again.')}}
function page(rows=[]){const items=rows.slice(0,20),last=items.at(-1);return {items,nextCursor:rows.length>20?Buffer.from(JSON.stringify({time:last.updated_at,id:last.id})).toString('base64url'):null}}
function createSocialHandler({env=process.env,fetchImpl=fetch,auth=createAuthHandler({env,fetchImpl}),now=()=>Date.now()}={}){
 const limits=new Map();
 function throttle(id){const time=now();for(const [key,bucket]of limits)if(time-bucket.start>=60000)limits.delete(key);let bucket=limits.get(id);if(!bucket){if(limits.size>=4096)throw new AuthError(429,'Please try again shortly.');limits.set(id,bucket={start:time,count:0})}if(++bucket.count>40)throw new AuthError(429,'Please slow down and try again in a minute.')}
 async function rpc(config,name,session,body){let r;try{r=await fetchImpl(config.service+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:config.key,Authorization:'Bearer '+session.token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000),redirect:'error'})}catch{throw new AuthError(503,'Friends are temporarily unavailable. Please try again.')}const data=await r.json().catch(()=>null);if(!r.ok){if(['PGRST202','PGRST205','42P01'].includes(data?.code))throw new AuthError(503,'Friends are being connected. Please try again shortly.');if(data?.code==='23505')throw new AuthError(409,'That username is already taken. Choose another.');if(data?.code==='P0001'||r.status===429)throw new AuthError(429,'Please wait before sending another request. A declined player cannot be requested again for 24 hours.');if(data?.code==='42501'||r.status===403)throw new AuthError(403,'This friend request action is not allowed for your account.');if(data?.code==='22023')throw new AuthError(400,['That username is reserved','You cannot add yourself','Choose your username first','Player not found','You are not friends with this player'].includes(data.message)?data.message:'Check the username or friend request and try again.');if(r.status===401)throw new AuthError(401,'Please sign in again.');throw new AuthError(503,'Unable to load friends. Please try again.')}return data}
 return async(req,res)=>{
  const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith('/api/social/'))return false;
  res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Cookie');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Type','application/json; charset=utf-8');
  try{
   const config=configuration(env);if(!config)throw new AuthError(503,'Friends are not connected yet.');const route=url.pathname.slice(12),reads=['player','profile','dashboard','connections','search'],writes=['profile','request','accept','decline','cancel','remove'];
   if(!(req.method==='GET'?reads:writes).includes(route)||!['GET','POST'].includes(req.method))throw new AuthError(405,'This friends action is not supported.');
   if(req.method==='POST')sameOrigin(req,config);
   const session=await auth.session(req,res);if(!session)throw new AuthError(401,'Sign in to choose a username and connect with players.');throttle(session.user.id);
   let result;
   if(req.method==='GET'){
    if(route==='player'){const id=url.searchParams.get('id');if(!UUID.test(id||''))throw new AuthError(404,'Player profile not found.');const player=await rpc(config,'nexus_player_view',session,{p_player:id});if(!player)throw new AuthError(404,'Player profile not found.');result={player};}
    else if(route==='search')result={items:await rpc(config,'nexus_social_search',session,{p_query:username(url.searchParams.get('q'))})};
    else {const kind=route==='dashboard'?'all':route==='profile'?'profile':url.searchParams.get('kind');if(!['all','profile','incoming','outgoing','friends'].includes(kind))throw new AuthError(400,'Choose a valid friends list.');const before=cursor(url.searchParams.get('cursor')),data=await rpc(config,'nexus_social_view',session,{p_kind:kind,p_before:before?.time||null,p_before_id:before?.id||null});result={profile:data.profile};for(const name of ['incoming','outgoing','friends'])if(data[name])result[name]=page(data[name]);}
   }else {
    const body=await readBody(req);
    if(route==='profile')result={profile:await rpc(config,'nexus_social_profile',session,{p_username:username(body.username)}),message:'Username saved.'};
    else {const args={p_action:route};if(route==='request')args.p_username=username(body.username);else {if(typeof body.requestId!=='string'||!UUID.test(body.requestId))throw new AuthError(400,'Choose a valid friend request.');args.p_request=body.requestId}result=await rpc(config,'nexus_social_action',session,args);}
   }
   res.writeHead(200);res.end(JSON.stringify(result));
  }catch(error){res.writeHead(error instanceof AuthError?error.status:500);res.end(JSON.stringify({error:error instanceof AuthError?error.message:'Unable to complete this friends action.'}))}
  return true;
 };
}
module.exports={createSocialHandler,username,cursor,page};
