const {createSocialHandler}=require('../../lib/social.cjs');
const handle=createSocialHandler();
module.exports=async(req,res)=>{if(req.body!==undefined){const bytes=Buffer.from(typeof req.body==='string'?req.body:JSON.stringify(req.body));req[Symbol.asyncIterator]=async function*(){yield bytes}}await handle(req,res)};
