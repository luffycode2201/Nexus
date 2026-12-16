const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const clock=require('../dist/event-clock.js');
test('date-only closing day remains included through the calendar day in IST',()=>{const event={start:'2026-12-17',end:'2026-12-26'};assert.equal(clock.status(event,Date.parse('2026-12-26T23:59:59+05:30')).key,'live');assert.equal(clock.status(event,Date.parse('2026-12-27T00:00:00+05:30')).key,'ended')});
test('precise UTC event ends exactly at its published deadline',()=>{const event={start:'2026-12-12T02:00:00Z',end:'2026-12-24T02:00:00Z'};assert.equal(clock.status(event,Date.parse('2026-12-24T01:59:59Z')).key,'live');assert.equal(clock.status(event,Date.parse(event.end)).key,'ended')});
test('missing event dates never become fabricated live windows',()=>{assert.equal(clock.status({start:null,end:null}).key,'unconfirmed');assert.equal(clock.status({start:'2026-12-02',end:null},Date.parse('2026-12-11T00:00:00Z')).key,'announced');assert.equal(clock.format(null),'Not announced')});
test('calendar opening is evaluated against the IST date',()=>{const event={start:'2026-12-17',end:'2026-12-26'};assert.equal(clock.status(event,Date.parse('2026-12-16T18:29:59Z')).key,'upcoming');assert.equal(clock.status(event,Date.parse('2026-12-16T18:30:00Z')).key,'live')});
test('published UTC times display the correct India date and time',()=>{assert.match(clock.format('2026-12-12T02:00:00Z'),/12 Dec 2026/);assert.match(clock.format('2026-12-12T02:00:00Z'),/07:30/)});
test('near-term exact launches do not falsely say tomorrow',()=>{assert.equal(clock.status({start:'2026-12-12T02:00:00Z',end:null},Date.parse('2026-12-12T01:00:00Z')).detail,'Starts in 1 hour')});
test('all six games have sourced events and a real standalone page',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('dist/events-data.js','utf8'),context);vm.runInNewContext(fs.readFileSync('dist/games.js','utf8'),context);const items=context.window.NEXUS_EVENTS.items;assert.equal(new Set(items.map(e=>e.id)).size,items.length);for(const game of context.window.NEXUS_GAMES){assert.ok(items.some(e=>e.game===game.id));assert.ok(fs.existsSync(`dist/games/${game.id}.html`))}for(const event of items){assert.equal(new URL(event.source).protocol,'https:');if(event.start)assert.ok(Number.isFinite(clock.boundary(event.start)));if(event.end)assert.ok(clock.boundary(event.end,true)>clock.boundary(event.start))}});
test('upcoming filter includes undated announcements and excludes closed windows',()=>{const now=Date.parse('2026-12-11T12:00:00+05:30');const items=[{game:'bgmi',start:'2026-12-17',end:'2026-12-26'},{game:'freefire',start:null,end:null},{game:'bgmi',start:'2026-11-01',end:'2026-11-30'}];assert.equal(clock.filter(items,'all','upcoming',now).length,2);assert.equal(clock.filter(items,'bgmi','upcoming',now).length,1)});
test('multipage navigation references existing pages and section anchors',()=>{
  const path=require('node:path');
  const files=fs.readdirSync('dist').filter(f=>f.endsWith('.html')).map(f=>'dist/'+f).concat(fs.readdirSync('dist/games').map(f=>'dist/games/'+f));
  assert.equal(files.length,18);
  for(const page of ['auth','reset-password','account','admin','feed','friends','chats','player'])assert.ok(files.includes('dist/'+page+'.html'));
  for(const file of files){const html=fs.readFileSync(file,'utf8');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,file+' has duplicate IDs');for(const [,href]of html.matchAll(/href="([^"]+)"/g)){if(href.startsWith('#')&&href.length>1)assert.ok(ids.includes(href.slice(1)),file+' missing '+href);if(href.startsWith('/')&&!href.startsWith('//'))assert.ok(fs.existsSync(path.join('dist',href.split(/[?#]/)[0])),file+' broken link '+href)}}
});
