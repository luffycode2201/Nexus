(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusEventClock=api})(typeof window!=='undefined'?window:this,function(){
  'use strict';
  const DAY=86400000,OFFSET=19800000;
  const dateOnly=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s);
  function boundary(value,end=false){if(!value)return null;return dateOnly(value)?Date.parse(value+'T00:00:00+05:30')+(end?DAY:0):Date.parse(value)}
  function status(event,now=Date.now()){
    const start=boundary(event.start),end=boundary(event.end,true);
    if(end!==null&&now>=end)return {key:'ended',label:'Ended',detail:'Event window closed'};
    if(start===null)return {key:'unconfirmed',label:'Dates unconfirmed',detail:'Awaiting official dates'};
    if(now<start){const days=dateOnly(event.start)?Math.round((Math.floor((start+OFFSET)/DAY)-Math.floor((now+OFFSET)/DAY))):Math.ceil((start-now)/DAY);const hours=Math.ceil((start-now)/3600000);return {key:'upcoming',label:'Upcoming',detail:!dateOnly(event.start)&&hours<24?`Starts in ${hours} ${hours===1?'hour':'hours'}`:days<=1?'Starts tomorrow':`Starts in ${days} days`}}
    if(end===null)return {key:'announced',label:'Started · end unconfirmed',detail:'Check the in-game calendar'};
    return {key:'live',label:'Within announced window',detail:dateOnly(event.end)?`Through ${format(event.end)}`:`Ends ${format(event.end)}`};
  }
  function format(value){if(!value)return 'Not announced';const precise=!dateOnly(value);return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',...(precise?{hour:'2-digit',minute:'2-digit',hour12:true,timeZoneName:'short'}:{}),timeZone:precise?'Asia/Kolkata':'UTC'}).format(new Date(precise?value:value+'T12:00:00Z')).replace('GMT+5:30','IST')}
  function filter(items,game,view,now=Date.now()){
    return items.filter(e=>{
      if(game!=='all'&&e.game!==game)return false;
      const key=status(e,now).key;
      return view==='all'||(view==='upcoming'?['upcoming','unconfirmed'].includes(key):view==='active'?['live','announced'].includes(key):key==='ended');
    }).sort((a,b)=>(boundary(a.start)??Infinity)-(boundary(b.start)??Infinity));
  }
  return {dateOnly,boundary,status,format,filter};
});
