const {createAuthHandler}=require('../../lib/auth.cjs');
const handle=createAuthHandler();
module.exports=async(req,res)=>{
  if(req.body!==undefined){const bytes=Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body));req[Symbol.asyncIterator]=async function*(){yield bytes}}
  if(!await handle(req,res)){res.writeHead(404,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Account action not found.'}))}
};
