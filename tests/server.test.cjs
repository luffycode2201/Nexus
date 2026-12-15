const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createSiteServer}=require('../server.cjs');
test('cached pages revalidate while compressed versioned assets can be reused',async t=>{
  const server=createSiteServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
  const origin='http://127.0.0.1:'+server.address().port;
  const page=await fetch(origin+'/index.html');assert.equal(page.status,200);assert.match(page.headers.get('cache-control'),/must-revalidate/);const etag=page.headers.get('etag');const html=await page.text();assert.match(html,/START HERE\./);
  const cached=await fetch(origin+'/index.html',{headers:{'If-None-Match':etag}});assert.equal(cached.status,304);assert.equal(await cached.text(),'');
  const bundleUrl=html.match(/src="([^\"]*learning-bundle\.js[^\"]*)"/)[1];const bundle=await fetch(origin+bundleUrl,{headers:{'Accept-Encoding':'gzip'}});assert.equal(bundle.headers.get('content-encoding'),'gzip');assert.match(bundle.headers.get('cache-control'),/immutable/);assert.match(await bundle.text(),/NEXUS_GAMES/);
  const font=await fetch(origin+'/assets/fonts/dm-sans-400-700.woff2');assert.equal(font.headers.get('content-type'),'font/woff2');await font.arrayBuffer();
  const head=await fetch(origin+'/library.html',{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
  const missing=await fetch(origin+'/does-not-exist.html');assert.equal(missing.status,404);
});
