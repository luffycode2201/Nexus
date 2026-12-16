const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {gzip}=require('node:zlib');
const {promisify}=require('node:util');
const compress=promisify(gzip);
const {createAuthHandler}=require('./lib/auth.cjs');
const {createFeedHandler}=require('./lib/feed.cjs');
const {createMediaHandler}=require('./lib/media.cjs');
const {createSocialHandler}=require('./lib/social.cjs');
const {createChatHandler}=require('./lib/chat.cjs');
try{process.loadEnvFile(path.join(__dirname,'.env.local'))}catch(error){if(error.code!=='ENOENT')throw error}
const root=path.join(__dirname,'dist');
const types={json:'application/json; charset=utf-8',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',woff2:'font/woff2'};
function createSiteServer(options={}){
  const cache=new Map();
  const auth=createAuthHandler(options);
  const feed=createFeedHandler({...options,auth});
  const media=createMediaHandler({...options,auth});
  const social=createSocialHandler({...options,auth});
  const chat=createChatHandler({...options,auth});
  return http.createServer(async(req,res)=>{
    if(req.url.startsWith('/api/auth/')){await auth(req,res);return}
    if(req.url.startsWith('/api/feed/')){await feed(req,res);return}
    if(req.url.startsWith('/api/media/')){await media(req,res);return}
    if(req.url.startsWith('/api/social/')){await social(req,res);return}
    if(req.url.startsWith('/api/chat/')){await chat(req,res);return}
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'});return res.end()}
    let url,file;
    try{url=new URL(req.url,'http://localhost');file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname))}catch{res.writeHead(400);return res.end('Bad request')}
    if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end('Forbidden')}
    try{
      const stat=await fs.stat(file);if(!stat.isFile()){res.writeHead(404);return res.end('Not found')}
      const extension=path.extname(file).slice(1),etag=`W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`;
      res.setHeader('Content-Type',types[extension]||'application/octet-stream');
      res.setHeader('ETag',etag);res.setHeader('Vary','Accept-Encoding');
      const versioned=/^[a-f0-9]{12}$/.test(url.searchParams.get('v')||'');
      res.setHeader('Cache-Control',extension==='woff2'||versioned?'public, max-age=31536000, immutable':'public, max-age=0, must-revalidate');
      if(req.headers['if-none-match']?.split(/\s*,\s*/).includes(etag)){res.writeHead(304);return res.end()}
      let entry=cache.get(file);
      if(!entry||entry.etag!==etag){entry={etag,bytes:await fs.readFile(file),compressed:null};cache.set(file,entry)}
      let bytes=entry.bytes;
      if(/\bgzip\b/.test(req.headers['accept-encoding']||'')&&['html','css','js','svg'].includes(extension)&&bytes.length>1024){entry.compressed??=compress(entry.bytes,{level:6});bytes=await entry.compressed;res.setHeader('Content-Encoding','gzip')}
      res.setHeader('Content-Length',bytes.length);res.writeHead(200);res.end(req.method==='HEAD'?undefined:bytes);
    }catch(error){res.writeHead(error.code==='ENOENT'?404:500);res.end(error.code==='ENOENT'?'Not found':'Unable to serve this file')}
  });
}
if(require.main===module)createSiteServer().listen(4173,'127.0.0.1',()=>console.log('Local: http://localhost:4173'));
module.exports={createSiteServer};
