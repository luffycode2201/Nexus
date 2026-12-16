const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../dist');
require('./expanded-catalog.cjs')(root);
require('./catalog-pages.cjs')(root);
require('./auth-pages.cjs')(root);
require('./feed-page.cjs')(root);
require('./friends-page.cjs')(root);
require('./chat-profile-pages.cjs')(root);
const shared=['theme.js','games.js','events-data.js','event-clock.js','navigation.js','training-model.js','training-ui.js','game-effects.js','publisher-updates.js','events-ui.js','academy.js','scroll-motion.js','locales.js','i18n.js','auth.js','pictures.js','feed.js','social.js','chat-attachments.js','chat.js','player.js'];
fs.writeFileSync(path.join(root,'academy-bundle.js'),shared.map(file=>`/* ${file} */\n${fs.readFileSync(path.join(root,file),'utf8')}`).join('\n;\n'));
const hash=name=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex').slice(0,12);
const localeContext={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'locales.js'),'utf8'),localeContext);
fs.writeFileSync(path.join(root,'locale-base.js'),'window.NEXUS_LOCALES='+JSON.stringify({languages:localeContext.window.NEXUS_LOCALES.languages,rows:[],quickStart:{},fullUrl:'/locales.js?v='+hash('locales.js')})+';');
const bundles={
 'core-bundle.js':['theme.js','navigation.js','scroll-motion.js','locale-base.js','i18n.js','auth.js'],
 'learning-bundle.js':['games.js','events-data.js','event-clock.js','training-model.js','training-ui.js','game-effects.js','publisher-updates.js','events-ui.js','academy.js'],
 'community-bundle.js':['pictures.js','feed.js','social.js'],
 'messaging-bundle.js':['chat-attachments.js','chat.js','player.js']
};
for(const [name,files]of Object.entries(bundles))fs.writeFileSync(path.join(root,name),files.map(file=>`/* ${file} */\n${fs.readFileSync(path.join(root,file),'utf8')}`).join('\n;\n'));
const pages=fs.readdirSync(root).filter(n=>n.endsWith('.html')).map(n=>path.join(root,n)).concat(fs.readdirSync(path.join(root,'games')).map(n=>path.join(root,'games',n)));
for(const file of pages){
  let html=fs.readFileSync(file,'utf8');
  if(!html.includes('academy-bundle.js')){
    html=html.replace(/<script src="\/(?:games|events-data|event-clock|game-effects|events-ui|academy)\.js" defer><\/script>/g,'');
    html=html.replace('</body>','<script src="/academy-bundle.js" defer></script></body>');
    // Preserve execution order: the shared features initialise before the page-specific script.
    html=html.replace(/(<script src="\/(?:site-common|app)\.js" defer><\/script>)([\s\S]*?)(<script src="\/academy-bundle\.js" defer><\/script>)/, '$3$1$2');
    html=html.replace(/(<script src="app\.js" defer><\/script>)([\s\S]*?)(<script src="\/academy-bundle\.js" defer><\/script>)/, '$3$1$2');
  }
  // Load only the features used on this page. All remain native deferred scripts.
  html=html.replace(/<script src="\/?(?:academy|core|learning|community|messaging)-bundle\.js(?:\?[^\"]*)?" defer><\/script>/g,'');
  const accountPage=['library.html','auth.html','reset-password.html','account.html','admin.html','feed.html','friends.html','chats.html','player.html'].includes(path.basename(file));
  const pageBundles=[...(!accountPage?['learning-bundle.js']:[]),'core-bundle.js',...(['account.html','admin.html','feed.html','friends.html','chats.html','player.html'].includes(path.basename(file))?['community-bundle.js']:[]),...(['chats.html','player.html'].includes(path.basename(file))?['messaging-bundle.js']:[])];
  const tags=pageBundles.map(name=>`<script src="/${name}?v=${hash(name)}" defer></script>`).join('');
  html=html.replace(/(<script src="\/?(?:controller|site-common|app)\.js(?:\?[^\"]*)?" defer><\/script>)/,tags+'$1');
  if(!html.includes('/fonts.css'))html=html.replace(/<link rel="stylesheet" href="\/?style\.css(?:\?[^\"]*)?">/,'<link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/style.css">');
  if(!html.includes('/performance.css'))html=html.replace('</head>','<link rel="stylesheet" href="/performance.css"></head>');
  if(!html.includes('/neon-training.css'))html=html.replace('</head>','<link rel="stylesheet" href="/neon-training.css"></head>');
  if(!html.includes('/languages.css'))html=html.replace('</head>','<link rel="stylesheet" href="/languages.css"></head>');
  if(!html.includes('/auth.css'))html=html.replace('</head>','<link rel="stylesheet" href="/auth.css"></head>');
  if(!html.includes('/feed.css'))html=html.replace('</head>','<link rel="stylesheet" href="/feed.css"></head>');
  if(['account.html','friends.html','chats.html','player.html'].includes(path.basename(file))&&!html.includes('/social.css'))html=html.replace('</head>','<link rel="stylesheet" href="/social.css"></head>');
  if(['chats.html','player.html'].includes(path.basename(file))&&!html.includes('/messaging.css'))html=html.replace('</head>','<link rel="stylesheet" href="/messaging.css"></head>');
  if(path.basename(file)==='chats.html'&&!html.includes('/chat-layout.css'))html=html.replace('</head>','<link rel="stylesheet" href="/chat-layout.css"></head>');
  if(!html.includes('/header.css'))html=html.replace('</head>','<link rel="stylesheet" href="/header.css"></head>');
  if(!html.match(/<nav\b[\s\S]*?href="\/feed.html"[\s\S]*?<\/nav>/))html=html.replace('</nav>','<a href="/feed.html">Community</a></nav>');
  if(path.basename(file)==='index.html'){
    if(!html.includes('/controller.css'))html=html.replace('</head>','<link rel="stylesheet" href="/controller.css"></head>');
    if(!html.includes('/controller.js'))html=html.replace(/(<script src="\/app\.js(?:\?[^\"]*)?" defer><\/script>)/,'<script src="/controller.js" defer></script>$1');
  }
  if(!html.includes('rel="preload" href="/assets/fonts/dm-sans'))html=html.replace('</head>','<link rel="preload" href="/assets/fonts/dm-sans-400-700.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/barlow-condensed-800.woff2" as="font" type="font/woff2" crossorigin></head>');
  html=html.replace(/(href|src)="\/?(fonts\.css|style\.css|academy\.css|expansion\.css|performance\.css|neon-training\.css|languages\.css|auth\.css|feed\.css|social\.css|messaging\.css|chat-layout\.css|header\.css|controller\.css|controller\.js|academy-bundle\.js|app\.js|site-common\.js)(?:\?[^\"]*)?"/g,(_,attr,name)=>`${attr}="/${name}?v=${hash(name)}"`);
  fs.writeFileSync(file,html);
}
console.log(`Built one shared bundle and versioned local assets for ${pages.length} pages.`);
