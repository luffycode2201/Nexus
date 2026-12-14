const {createMediaHandler}=require('../../lib/media.cjs');
const handle=createMediaHandler();
module.exports=async(req,res)=>{if(req.body!==undefined){const bytes=Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body));req[Symbol.asyncIterator]=async function*(){yield bytes}}await handle(req,res)};
