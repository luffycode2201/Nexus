const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../dist/locales.js'),'utf8'),context);
const data=context.window.NEXUS_LOCALES;
test('all six language choices have complete interface entries with unique source keys',()=>{
  assert.deepEqual(Array.from(data.languages,entry=>entry[0]),['en','hi','ta','te','kn','ml']);
  const keys=new Set();for(const row of data.rows){assert.equal(row.length,6,row[0]);assert.ok(!keys.has(row[0].toLowerCase()),row[0]);keys.add(row[0].toLowerCase());for(const text of row)assert.ok(typeof text==='string'&&text.trim(),row[0]);const tokens=row[0].match(/\{\w+\}/g)||[];for(const translated of row.slice(1))for(const token of tokens)assert.ok(translated.includes(token),`${row[0]}: ${token}`)}
});
test('every game has a quick-start summary in all six languages',()=>{
  assert.equal(Object.keys(data.quickStart).length,6);for(const game of ['bgmi','codm','freefire','valorant','codpc','pubgpc']){assert.equal(data.quickStart[game].length,6);for(const text of data.quickStart[game])assert.ok(text.length>40)}
});
