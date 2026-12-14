'use strict';
const {createAuthHandler,configuration,AuthError,readBody,sameOrigin}=require('./auth.cjs');
const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const GAMES=['general','bgmi','codm','freefire','valorant','codpc','pubgpc'];
function identifier(value){if(typeof value!=='string'||!UUID.test(value))throw new AuthError(400,'Choose a valid post or comment.');return value}
function content(value,min,max){if(typeof value!=='string'||value.includes('\0'))throw new AuthError(400,'Enter text for your post or comment.');const text=value.trim(),length=Array.from(text).length;if(length<min||length>max)throw new AuthError(400,`Use ${min}–${max} characters.`);return text}
function cursor(value){if(!value)return null;try{if(value.length>300)throw Error();const data=JSON.parse(Buffer.from(value,'base64url').toString());if(typeof data.time!=='string'||!Number.isFinite(Date.parse(data.time))||!UUID.test(data.id))throw Error();return data}catch{throw new AuthError(400,'This page link is invalid. Refresh the feed and try again.')}}
function page(rows,limit){const more=rows.length>limit,items=rows.slice(0,limit),last=items.at(-1);return {items,nextCursor:more&&last?Buffer.from(JSON.stringify({time:last.created_at,id:last.id})).toString('base64url'):null}}
function createFeedHandler({env=process.env,fetchImpl=fetch,auth=createAuthHandler({env,fetchImpl}),now=()=>Date.now()}={}){
  const writes=new Map();
  function throttle(user){const time=now();for(const [id,bucket]of writes)if(time-bucket.start>60000)writes.delete(id);let bucket=writes.get(user.id);if(!bucket){if(writes.size>4096)throw new AuthError(429,'The community is busy. Please try again shortly.');bucket={start:time,count:0};writes.set(user.id,bucket)}if(++bucket.count>60)throw new AuthError(429,'Please slow down and try again in a minute.')}
  async function store(config,path,session,method='GET',body,prefer){let response;try{response=await fetchImpl(config.service+'/rest/v1/'+path,{method,headers:{apikey:config.key,...(session?{Authorization:'Bearer '+session.token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...(prefer?{Prefer:prefer}:{})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(12000),redirect:'error'})}catch{throw new AuthError(503,'The community feed is temporarily unavailable. Please try again.')}
    const data=await response.json().catch(()=>null);if(!response.ok){if(['PGRST202','PGRST205','42P01'].includes(data?.code))throw new AuthError(503,'The community feed is being connected. Please try again shortly.');if(response.status===429||data?.code==='P0001')throw new AuthError(429,'Please wait a little before posting again.');if(response.status===401)throw new AuthError(401,'Please sign in again to continue.');if(response.status===403||data?.code==='42501')throw new AuthError(403,'You do not have permission to change this content.');if(data?.code==='23503')throw new AuthError(404,'That post is no longer available.');if(response.status>=500)throw new AuthError(503,'The community feed is temporarily unavailable.');throw new AuthError(400,'Unable to save this change. Refresh the feed and try again.')}
    return data;
  }
  const rpc=(config,name,session,body)=>store(config,'rpc/'+name,session,'POST',body);
  const postView=async(config,session,id)=>(await rpc(config,'nexus_feed_page',session,{p_post:id,p_limit:1}))[0]||null;
  return async function handleFeed(req,res){const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith('/api/feed/'))return false;
    res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Cookie');res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');
    try{
      const config=configuration(env);if(!config)throw new AuthError(503,'The community feed is not connected yet.');
      const route=url.pathname.slice('/api/feed/'.length),reads=['posts','comments'],actions=['posts','comments','like','delete-post','delete-comment'];
      if(!actions.includes(route))throw new AuthError(404,'This community action was not found.');
      if(req.method!=='POST'&&!(req.method==='GET'&&reads.includes(route))){res.setHeader('Allow',reads.includes(route)?'GET, POST':'POST');throw new AuthError(405,'This request method is not supported.')}
      if(req.method==='POST')sameOrigin(req,config);
      const session=await auth.session(req,res);
      let result;
      if(req.method==='GET'&&route==='posts'){
        const game=url.searchParams.get('game'),kind=url.searchParams.get('kind'),before=cursor(url.searchParams.get('cursor')),focus=url.searchParams.get('post');
        if(game&&game!=='all'&&!GAMES.includes(game))throw new AuthError(400,'Choose one of the available games.');if(kind&&kind!=='all'&&!['improvement','suggestion'].includes(kind))throw new AuthError(400,'Choose a valid post category.');
        const rows=await rpc(config,'nexus_feed_page',session,{p_game:game&&game!=='all'?game:null,p_kind:kind&&kind!=='all'?kind:null,p_before:before?.time||null,p_before_id:before?.id||null,p_post:focus?identifier(focus):null,p_limit:21});result=page(rows,20);
      }else if(req.method==='GET'){
        const after=cursor(url.searchParams.get('cursor'));result=page(await rpc(config,'nexus_feed_comments_page',session,{p_post:identifier(url.searchParams.get('post')),p_after:after?.time||null,p_after_id:after?.id||null,p_limit:11}),10);
      }else{
        if(!session)throw new AuthError(401,'Sign in to post, like, or comment.');throttle(session.user);const body=await readBody(req);
        if(route==='posts'){
          if(!GAMES.includes(body.game)||!['improvement','suggestion'].includes(body.kind))throw new AuthError(400,'Choose a game and post category.');
          const rows=await store(config,'nexus_feed_posts?select=id',session,'POST',{author_id:session.user.id,author_name:session.user.name,content:content(body.content,5,2000),game:body.game,kind:body.kind,...(body.imageId?{image_id:identifier(body.imageId)}:{})},'return=representation');result={post:await postView(config,session,rows[0].id)};
        }else if(route==='comments'){
          const postId=identifier(body.postId);const rows=await store(config,'nexus_feed_comments?select=id',session,'POST',{post_id:postId,author_id:session.user.id,author_name:session.user.name,content:content(body.content,1,800)},'return=representation');result={id:rows[0].id,post:await postView(config,session,postId)};
        }else if(route==='like'){
          const postId=identifier(body.postId);if(typeof body.liked!=='boolean')throw new AuthError(400,'Choose whether to like this post.');
          if(body.liked)await store(config,'nexus_feed_likes?on_conflict=post_id,user_id',session,'POST',{post_id:postId,user_id:session.user.id},'resolution=ignore-duplicates,return=minimal');
          else await store(config,`nexus_feed_likes?post_id=eq.${postId}&user_id=eq.${session.user.id}`,session,'DELETE');result={post:await postView(config,session,postId)};
        }else if(route==='delete-post'){
          const id=identifier(body.postId);const target=await postView(config,session,id);if(!target)throw new AuthError(404,'That post is no longer available.');if(target.author_id!==session.user.id&&session.user.role!=='admin')throw new AuthError(403,'You can only delete your own posts.');
          const rows=await store(config,'nexus_feed_posts?id=eq.'+id+'&select=id',session,'DELETE',undefined,'return=representation');if(!rows?.length)throw new AuthError(403,'You cannot delete this post.');result={deletedId:id};
        }else{
          const id=identifier(body.commentId),targets=await store(config,'nexus_feed_comments?id=eq.'+id+'&select=id,post_id,author_id',session);const target=targets[0];if(!target)throw new AuthError(404,'That comment is no longer available.');if(target.author_id!==session.user.id&&session.user.role!=='admin')throw new AuthError(403,'You can only delete your own comments.');
          const rows=await store(config,'nexus_feed_comments?id=eq.'+id+'&select=id',session,'DELETE',undefined,'return=representation');if(!rows?.length)throw new AuthError(403,'You cannot delete this comment.');result={deletedId:id,post:await postView(config,session,target.post_id)};
        }
      }
      res.writeHead(200);res.end(JSON.stringify(result));
    }catch(error){res.writeHead(error instanceof AuthError?error.status:500);res.end(JSON.stringify({error:error instanceof AuthError?error.message:'Unable to complete this community action. Please try again.'}))}
    return true;
  };
}
module.exports={createFeedHandler,content,cursor};
