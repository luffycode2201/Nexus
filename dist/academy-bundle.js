/* theme.js */
(() => {
  'use strict';
  const palette=['#c3ff52','#b49aff','#62ddff','#b91c1c','#ffd166','#ffad66'];
  let accent=palette[0];try{let saved=localStorage.getItem('nexus-accent');if(['#ff9ad5','#ff5c5c'].includes(saved)){saved='#b91c1c';localStorage.setItem('nexus-accent',saved)}if(palette.includes(saved))accent=saved}catch{}
  let scrollColors=true;try{scrollColors=localStorage.getItem('nexus-scroll-colors')!=='off'}catch{}
  let anchor=window.scrollY,base=palette.indexOf(accent),frame=0,lastPaint=0,lastScroll=anchor,lastStep=null;const swatches=[...document.querySelectorAll('.swatch[data-color]')];const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  function paint(color){
    document.documentElement.style.setProperty('--accent',color);
    const linear=rgb(color).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
    document.documentElement.classList.toggle('dark-accent',linear[0]*.2126+linear[1]*.7152+linear[2]*.0722<.179);
    swatches.forEach(button=>{const selected=button.dataset.color===color;if(button.getAttribute('aria-pressed')!==String(selected)){button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected))}});
  }
  function apply(color,save=false){if(!palette.includes(color))return;accent=color;base=palette.indexOf(color);anchor=window.scrollY;lastScroll=anchor;lastStep=null;paint(color);if(save)try{localStorage.setItem('nexus-accent',color)}catch{}}
  function updateScroll(now){frame=0;if(!scrollColors||document.hidden||document.body.classList.contains('motion-off')||motionPreference.matches)return;const position=window.scrollY,step=Math.floor((position-anchor)/160);if(step===lastStep)return;if(now-lastPaint<80){frame=requestAnimationFrame(updateScroll);return}lastStep=step;lastScroll=position;lastPaint=now;const progress=((base+step/4)%palette.length+palette.length)%palette.length,index=Math.floor(progress),mix=progress-index;const a=rgb(palette[index]),b=rgb(palette[(index+1)%palette.length]);const color='#'+a.map((v,i)=>Math.round(v+(b[i]-v)*mix).toString(16).padStart(2,'0')).join('');paint(color)}
  window.addEventListener('scroll',()=>{if(scrollColors&&!frame)frame=requestAnimationFrame(updateScroll)},{passive:true});
  document.querySelectorAll('.accent-options').forEach(menu=>{const label=document.createElement('label');label.className='scroll-color-setting';label.innerHTML='<input type="checkbox" aria-label="Change theme colors while scrolling"><span>Colors follow your scroll<small>Turn off to keep one color.</small></span>';const input=label.querySelector('input');input.checked=scrollColors;input.addEventListener('change',()=>{scrollColors=input.checked;try{localStorage.setItem('nexus-scroll-colors',scrollColors?'on':'off')}catch{}if(!scrollColors){cancelAnimationFrame(frame);frame=0;paint(accent)}else{anchor=window.scrollY;lastScroll=anchor;base=palette.indexOf(accent)}document.querySelectorAll('.scroll-color-setting input').forEach(other=>other.checked=scrollColors)});menu.append(label)});
  apply(accent);
  document.querySelectorAll('.swatch[data-color]').forEach(button=>button.addEventListener('click',()=>{apply(button.dataset.color,true);const menu=button.closest('.color-menu');if(menu)menu.open=false}));
  document.addEventListener('click',event=>document.querySelectorAll('.color-menu[open]').forEach(menu=>{if(!menu.contains(event.target))menu.open=false}));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')document.querySelectorAll('.color-menu[open]').forEach(menu=>{menu.open=false;menu.querySelector('summary').focus()})});
})();

;
/* games.js */
window.NEXUS_GAMES = [
  {
    id:'bgmi', name:'BGMI Mobile', fullName:'Battlegrounds Mobile India', platform:'mobile', genre:'Tactical battle royale', color:'#efb65c', logo:'bgmi-logo.webp', cover:'bgmi-cover.jpg',
    tagline:'Your first drop starts here.', description:'Land, find equipment, and survive a shrinking play zone. Learn the rhythm of a battle royale with solo, duo, or squad play.',
    download:'https://play.google.com/store/apps/details?id=com.pubg.imobile', downloadLabel:'Get on Google Play', official:'https://www.battlegroundsmobileindia.com/',
    note:'BGMI is the India-specific mobile title. Store availability depends on your region and device.',
    overview:'You parachute onto a map without a full loadout. Find weapons, armour, healing items, and transport while staying inside the safe zone. The last surviving player or team wins. A strong position and a coordinated squad can matter more than taking every fight.',
    objective:'Be the last player or squad standing.', startMode:'Training Grounds, then an unranked Classic match', controls:'Touch movement stick, camera swipe, aim-down-sights, fire, crouch, prone, and peek. Start with a comfortable two-thumb layout.',
    steps:[['Set up your screen','Place aim, fire, and movement buttons where you can reach them. Choose a stable frame rate before raising graphics quality.'],['Learn one weapon','In Training Grounds, practise short bursts at a fixed target with one assault rifle. Try attachments and learn how the recoil moves.'],['Take a quiet first drop','Choose a location away from the flight path. Find a helmet, vest, backpack, healing items, and a weapon before chasing opponents.'],['Move with the zone','Check the map often. Travel between cover and enter the next safe zone early rather than running across open ground at the last moment.']],
    mistakes:['Landing in the busiest location before learning to loot.','Standing still in the open while sorting equipment.','Splitting from your squad without a plan.'],
    practice:'Spend 10 minutes tracking targets and controlling short bursts. In your next match, focus on reaching cover before each fight.',
    ranks:['Bronze','Silver','Gold','Platinum','Diamond','Crown','Ace','Master','Challenger','Conqueror'], rankMode:'Classic ranked',
    rankSummary:'Rank progression is seasonal and mode-specific. Survival, placement, and combat performance influence progress. Recent promotion systems use Master and Challenger; older guides may call these Ace Master and Ace Dominator. Check the current in-game season screen for promotion missions and leaderboard rules.',
    rankSources:[['BGMI official promotion update','https://www.battlegroundsmobileindia.com/en/news/10783'],['Related mobile tier reference','https://pubgmobile.helpshift.com/hc/en/3-pubg-mobile/faq/126-what-are-the-season-tiers-and-ranking-rules-in-pubg-mobile/']],
    sources:[['Official game overview','https://krafton.in/games/battlegrounds-mobile-india-bgmi/']]
  },
  {
    id:'codm', name:'COD Mobile', fullName:'Call of Duty: Mobile', platform:'mobile', genre:'Multiplayer FPS / battle royale', color:'#d8db8a', logo:'codm-logo.webp', cover:'codm-cover.webp',
    tagline:'Find your aim. Find your squad.', description:'Explore fast team-based firefights and a separate battle royale experience. Start small, learn the objectives, and build confidence.',
    download:'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter', downloadLabel:'Get on Google Play', official:'https://www.callofduty.com/mobile', note:'This guide covers Call of Duty: Mobile, not the separate Warzone PC game. Regional mobile editions can have different store listings.',
    overview:'Multiplayer puts teams into compact maps with objectives such as eliminations, holding capture points, or planting a bomb. Battle Royale is a separate mode built around looting and survival. Begin with one multiplayer mode so you can learn its rules without switching systems every match.',
    objective:'Complete your mode’s objective with your team; eliminations alone do not win every mode.', startMode:'Tutorial and Practice vs. AI, then unranked Team Deathmatch', controls:'Touch movement and camera, aim, fire, reload, crouch, and jump. Try the aim and firing options in practice before deciding on a layout.',
    steps:[['Complete the tutorial','Learn movement, aim-down-sights, firing, and reloading. Test whether your sensitivity lets you turn and track comfortably.'],['Build one simple loadout','Choose a manageable assault rifle and learn its recoil. Keep the same loadout for several games before experimenting.'],['Learn a small map','Notice cover, common routes, and where enemies tend to appear. Keep your crosshair at likely enemy height as you move.'],['Play the objective','In Domination, help hold capture points. In Search & Destroy, respect the one-life round and support the bomb objective.']],
    mistakes:['Sprinting into every corner without checking it.','Reloading after every shot while exposed.','Ignoring capture points to chase eliminations.'], practice:'Track moving targets for five minutes, then play one match concentrating on crosshair placement and safe reloads.',
    ranks:['Rookie','Veteran','Elite','Pro','Master','Grandmaster','Legendary'], rankMode:'Multiplayer / Battle Royale',
    rankSummary:'Multiplayer and Battle Royale keep separate ranked progression. Ranked results move your points, and seasons reset progress according to the current rules. Account level, weapon level, and ranked tier describe different things.',
    rankSources:[['Official COD Mobile rank list','https://www.callofduty.com/mobile/esports/rules']], sources:[['Official modes and game overview','https://www.callofduty.com/mobile']]
  },
  {
    id:'freefire', name:'Free Fire', fullName:'Garena Free Fire', platform:'mobile', genre:'Battle royale / squad shooter', color:'#ff9858', logo:'freefire-logo.png', cover:'freefire-cover.jpg',
    tagline:'A small arena. A big first step.', description:'Learn mobile survival through short battle royale matches and round-based Clash Squad. Movement, cover, and teamwork are your starting tools.',
    download:'https://play.google.com/store/apps/details?id=com.dts.freefireth', downloadLabel:'Get on Google Play', official:'https://ff.garena.com/en/',
    note:'The original Free Fire listing may be unavailable in some regions, including India. Free Fire MAX is a separate official listing; check availability in your Play Store.', alternative:['Free Fire MAX on Google Play','https://play.google.com/store/apps/details?id=com.dts.freefiremax'],
    overview:'Battle Royale asks you to gather equipment and survive the closing safe zone. Clash Squad is a different, round-based team mode where you buy equipment between rounds. Character abilities add another layer, but cover, positioning, and reliable aim are the best place to begin.',
    objective:'Survive to the end in Battle Royale, or win team rounds in Clash Squad.', startMode:'Training, then an unranked Battle Royale or Clash Squad match', controls:'Touch movement, camera swipe, fire, aim, jump, crouch, and quick item use. Practise placing a gloo wall without losing track of your opponent.',
    steps:[['Make the controls comfortable','Adjust your button positions and sensitivity in Training. Practise moving, aiming, and firing without lifting the wrong thumb.'],['Learn basic equipment','Try a close-range and a mid-range weapon. Learn how to heal and use a gloo wall to create temporary cover.'],['Choose one mode','Learn Battle Royale survival or Clash Squad round flow first. Their ranked progression and win conditions are separate.'],['Fight from cover','Stay close to solid cover, watch the safe zone, and communicate before pushing with teammates.']],
    mistakes:['Taking open-field duels without cover or a gloo wall.','Forgetting to heal between engagements.','Treating Clash Squad purchases like Battle Royale loot.'], practice:'In Training, alternate between firing a short burst and placing cover. In a match, focus on healing safely after each fight.',
    ranks:['Bronze','Silver','Gold','Platinum','Diamond','Heroic','Elite Heroic','Master','Elite Master','Grandmaster'], rankMode:'Battle Royale / Clash Squad',
    rankSummary:'Battle Royale uses rank points; Clash Squad uses its own star-based progression. The two ladders are separate. Higher tiers and Grandmaster leaderboard positions follow regional and seasonal rules, so use the in-game rank panel for exact cutoffs.',
    rankSources:[['Current tier overview (community reference)','https://gameverse.app/blog/free-fire-ranks'],['Garena ranked updates','https://ff.garena.com/en/article/1332/']], sources:[['Official game overview','https://ff.garena.com/en/']]
  },
  {
    id:'valorant', name:'VALORANT', fullName:'VALORANT', platform:'pc', genre:'5v5 tactical FPS', color:'#ff6876', logo:'valorant-logo.png', cover:'valorant-cover.webp',
    tagline:'Think clearly. Aim deliberately.', description:'Two teams, precise gunplay, and agents with unique abilities. Learn how to attack, defend, and work together one round at a time.',
    download:'https://playvalorant.com/en-us/download/', downloadLabel:'Download for PC', official:'https://playvalorant.com/en-us/', note:'The PC edition installs through Riot’s official client and uses Vanguard. It does not have a Google Play download.',
    overview:'In the standard mode, two teams of five switch between attacking and defending. Attackers try to plant the Spike and protect it until detonation; defenders prevent the plant or defuse it. You have one life each round, and credits are used to buy equipment between rounds.',
    objective:'Win rounds by completing the Spike objective or eliminating the opposing team under the mode’s rules.', startMode:'The Range, then Swiftplay or Unrated', controls:'Keyboard movement, mouse aim, fire, walk, crouch, reload, and agent abilities. Stop moving before precise rifle shots.',
    steps:[['Start in the Range','Find a comfortable mouse sensitivity and practise stopping before firing. Use short controlled bursts rather than long sprays at distance.'],['Learn one agent','Read every ability and test it. Pick one agent to learn rather than changing after every difficult match.'],['Understand the economy','Buy with your team and leave credits for armour and useful abilities. A coordinated low-cost round is better than five different buying plans.'],['Learn the Spike and map','In Swiftplay, practise planting, defending, and defusing. Learn a few location names and give short, useful callouts.']],
    mistakes:['Running while expecting accurate rifle fire.','Using every ability before your team can act.','Buying expensive weapons when the rest of the team is saving.'], practice:'Spend five minutes on stop-and-shoot drills, then play Swiftplay and concentrate on clear callouts and trading a teammate’s fight.',
    ranks:['Iron','Bronze','Silver','Gold','Platinum','Diamond','Ascendant','Immortal','Radiant'], rankMode:'Competitive',
    rankSummary:'Rank Rating (RR) tracks competitive progression. Iron through Immortal each have three numbered tiers; Radiant is the highest rank. Ranked eligibility and placements come before your first rank. Immortal and Radiant use additional leaderboard requirements.',
    rankSources:[['Riot competitive FAQ','https://support.riotgames.com/en-us/valorant/gameplay/valorant-competitive-mode-faq']], sources:[['Official gameplay overview','https://playvalorant.com/en-us/']]
  },
  {
    id:'codpc', name:'COD PC', fullName:'Call of Duty: Warzone', platform:'pc', genre:'Battle royale / resurgence', color:'#a5c5d9', logo:'cod-logo.svg', cover:'cod-cover.webp',
    tagline:'Drop in with a plan.', description:'Start with Warzone, the free-to-play PC battle royale in the Call of Duty series. Learn armour, loadouts, rotations, and squad survival.',
    download:'https://www.callofduty.com/warzone', downloadLabel:'Get Warzone for PC', official:'https://www.callofduty.com/warzone', note:'“COD PC” here means Warzone. Paid Call of Duty releases are separate games with different modes and ranked rules. Use the official site to select an available PC launcher.',
    overview:'Warzone combines scavenging, gunfights, armour management, and movement across a closing map. Battle Royale and Resurgence have different return-to-match rules. Loadouts and equipment give you choices, but staying together and moving before the gas closes are essential beginner habits.',
    objective:'Keep your squad alive and be the final team in the selected survival mode.', startMode:'The available tutorial or training, then an unranked playlist', controls:'Keyboard movement, mouse aim, aim-down-sights, fire, armour plates, reload, crouch, and ping. Learn the armour and ping bindings early.',
    steps:[['Learn movement and armour','Practise moving between cover, aiming, reloading, and inserting armour plates. Keep controls comfortable before copying advanced movement.'],['Loot for survival','Prioritise a usable weapon, armour, ammunition, and cash. Re-plate and reload safely before starting another fight.'],['Keep the squad connected','Ping enemies and useful equipment. Push together so a teammate can help finish a fight or revive you.'],['Rotate before the gas','Read the map and choose a route with cover. Getting into a useful position early is often better than chasing one more elimination.']],
    mistakes:['Confusing Resurgence respawn rules with Battle Royale.','Starting a fight with broken armour.','Following a loadout guide for a different COD title.'], practice:'Learn one weapon’s recoil and the armour key. In your next unranked match, keep your squad within supporting distance.',
    ranks:['Bronze','Silver','Gold','Platinum','Diamond','Crimson','Iridescent','Top 250'], rankMode:'Warzone Ranked Play',
    rankSummary:'Skill Rating (SR) measures ranked progression. Division thresholds, entry requirements, available maps, and Ranked Play schedules depend on the season. Top 250 is a leaderboard bracket, not an automatic promotion at a fixed score. The ladder shown is Warzone’s documented Ranked Play structure; check the live playlist for availability.',
    rankSources:[['Official Warzone ranked season notes','https://www.callofduty.com/patchnotes/2026/09/call-of-duty-bo7-warzone-season-06-patch-notes']], sources:[['Official Warzone download and overview','https://www.callofduty.com/warzone']]
  },
  {
    id:'pubgpc', name:'PUBG PC', fullName:'PUBG: Battlegrounds', platform:'pc', genre:'Tactical battle royale', color:'#e8c16b', logo:'pubg-logo.webp', cover:'pubg-cover.jpg',
    tagline:'Survival is a skill.', description:'The PC battleground rewards patience, positioning, and measured gunplay. Build your fundamentals before you push into ranked.',
    download:'https://store.steampowered.com/app/578080/PUBG_BATTLEGROUNDS/', downloadLabel:'Get on Steam', official:'https://pubg.com/en/', note:'This is PUBG: Battlegrounds for PC, not PUBG Mobile or BGMI. Ranked access has separate requirements, including Battlegrounds Plus; check the game’s current access rules.',
    overview:'Drop onto a large map, collect weapons and supplies, and stay ahead of a shrinking blue zone. Gun recoil, sound, sightlines, and terrain all influence fights. Solo and squad play reward different decisions, but the goal is always to survive until the end.',
    objective:'Be the last surviving player or team.', startMode:'Basic Training and AI Training, then a normal unranked match', controls:'Keyboard movement, mouse aim, fire, aim-down-sights, lean, crouch, prone, inventory, and interact. Practise leaning around cover before using it in a fight.',
    steps:[['Complete the training','Learn to equip armour, heal, and switch weapons. Test how aiming, leaning, and movement affect your accuracy.'],['Control a familiar weapon','Choose one common rifle in Training. Practise single shots and short bursts at medium range before attempting long sprays.'],['Pick a manageable landing','Start away from busy drops. Gather basic gear, inspect the map, and identify cover and a route toward the next zone.'],['Use information before firing','Listen for nearby movement and look for cover and an escape route. Avoid revealing your position for a fight you cannot finish safely.']],
    mistakes:['Crossing open terrain without checking sightlines.','Staying in the blue zone too long while looting.','Assuming the PC ranks match BGMI ranks.'], practice:'Use Training to learn recoil and leaning. In your next normal match, practise choosing a covered route into each safe zone.',
    ranks:['Bronze','Silver','Gold','Platinum','Crystal','Diamond','Master','Survivor'], rankMode:'Ranked',
    rankSummary:'Rank Points (RP) track seasonal competitive progression. Crystal sits between Platinum and Diamond, and Survivor is the highest tier in the revised system. Older six-tier guides omit these additions. Ranked unlocks, promotion conditions, and season rewards should be checked in the current client.',
    rankSources:[['Official ranked revamp','https://pubg.com/en/news/8722'],['Official Season 44 tier list','https://pubg.com/en/news/11338']], sources:[['Official game overview','https://pubg.com/en/']]
  }
];

;
/* events-data.js */
/* Editorial snapshot. Only publisher/organiser announcements; never inferred season end dates. */
window.NEXUS_EVENTS = {
  checkedOn:'2026-12-11',
  timezone:'Asia/Kolkata',
  items:[
    {id:'bgmi-color-party',game:'bgmi',title:'Chicko’s Loot: Matching Color Party',kind:'In-game event',start:'2026-12-14',end:'2027-01-14',summary:'A seasonal egg-matching activity. Read the event rules before spending your collected Lucky Eggs.',source:'https://www.battlegroundsmobileindia.com/en/news/11408',sourceLabel:'KRAFTON · v4.7.0 patch notes'},
    {id:'bgmi-snow-festival',game:'bgmi',title:'Snow Festival',kind:'In-game event',start:'2026-12-17',end:'2026-12-26',summary:'Winter activities arrive in supported Arctic Chronicles, Brainrot, and Subzero maps. Crystal Ball availability has a separate end date.',source:'https://www.battlegroundsmobileindia.com/en/news/11408',sourceLabel:'KRAFTON · v4.7.0 patch notes'},
    {id:'bgmi-team-battle',game:'bgmi',title:'Team Popularity Battle',kind:'In-game event',start:'2026-12-19',end:'2027-01-04',summary:'The battle period follows registration on 14–19 December. Check the game for participation and reward rules.',source:'https://www.battlegroundsmobileindia.com/en/news/11408',sourceLabel:'KRAFTON · v4.7.0 patch notes'},
    {id:'codm-s11',game:'codm',title:'Season 11: Winter Wasteland',kind:'Season update',start:'2026-12-10T00:00:00Z',end:null,summary:'The seasonal update introduces Fallout-themed content and Bounty Cashout. A season end date is not stated in this announcement.',source:'https://www.callofduty.com/blog/2026/12/call-of-duty-mobile-season-11-winter-wasteland',sourceLabel:'Activision · Season 11 announcement',timingNote:'Launch announced as 9 December, 4 PM Pacific; displayed here in IST.'},
    {id:'codm-wasteland-2',game:'codm',title:'Wasteland 141: Scorpion Country',kind:'Event chapter',start:'2026-12-17',end:null,summary:'Chapter 2 opens with missions and bottle-cap rewards. The publisher gives an opening date, but no separate closing date.',source:'https://www.callofduty.com/blog/2026/12/call-of-duty-mobile-season-11-winter-wasteland',sourceLabel:'Activision · Season 11 announcement'},
    {id:'codm-wasteland-3',game:'codm',title:'Wasteland 141: West Tek Secrets',kind:'Event chapter',start:'2026-12-24',end:null,summary:'Chapter 3 opens with more event missions and exchange rewards. Check the in-game event page for its eventual closing time.',source:'https://www.callofduty.com/blog/2026/12/call-of-duty-mobile-season-11-winter-wasteland',sourceLabel:'Activision · Season 11 announcement'},
    {id:'ff-ben10',game:'freefire',title:'Free Fire × Ben 10: Hero Time',kind:'Collaboration',start:'2026-11-30',end:'2026-12-29',summary:'Garena’s collaboration includes character-inspired cosmetics and event missions. Regional availability and reward conditions may differ.',source:'https://ff.garena.com/en/article/1743/',sourceLabel:'Garena · collaboration announcement'},
    {id:'ff-winter-teaser',game:'freefire',title:'Winter content: official teaser',kind:'Announcement',start:null,end:null,summary:'Garena has teased upcoming content. This teaser does not confirm the event name, opening date, or closing date; dates remain unconfirmed.',source:'https://www.youtube.com/watch?v=8EBcyVPuZ3o',sourceLabel:'Garena Free Fire Global · official teaser'},
    {id:'val-kickoff-draw',game:'valorant',title:'VCT 2027 Kickoff bracket draws',kind:'Esports broadcast',start:'2026-12-13',end:'2026-12-13',summary:'Watch the draw for Americas, EMEA, and Pacific at Red Bull Home Ground. This is an esports broadcast, not an in-game event.',source:'https://valorantesports.com/en-US/news/vct-kickoff-draws-are-coming-to-red-bull-homegrounds',sourceLabel:'Riot Games · VALORANT Esports'},
    {id:'val-flashback',game:'valorant',title:'2026 VALORANT Flashback',kind:'Web experience',start:'2026-12-04',end:null,summary:'The annual recap is linked from Riot’s official news feed. A closing date is not stated there; visit the official experience for eligibility.',source:'https://playvalorant.com/en-us/news/',sourceLabel:'Riot Games · official news feed',timingNote:'4 December is the announcement date; an exact opening time was not provided.'},
    {id:'wz-reloaded',game:'codpc',title:'Warzone Season 1 Reloaded',kind:'Season update',start:'2026-12-02T17:00:00Z',end:null,summary:'The mid-season release brings playlists and holiday features. A Season 1 end date is not confirmed in the announcement.',source:'https://www.callofduty.com/blog/2026/12/call-of-duty-modern-warfare-4-warzone-season-1-reloaded-announcement',sourceLabel:'Activision · Reloaded announcement',timingNote:'Launch announced as 2 December, 9 AM Pacific; displayed here in IST.'},
    {id:'wz-supply',game:'codpc',title:'War on Christmas: Seasonal Supply Crates',kind:'Gameplay event',start:'2026-12-16',end:null,summary:'Seasonal Supply Crates are scheduled to arrive in Hajin. The announcement does not specify a closing date.',source:'https://www.callofduty.com/blog/2026/12/call-of-duty-modern-warfare-4-warzone-season-1-reloaded-announcement',sourceLabel:'Activision · Scheduled Operations'},
    {id:'pubg-born',game:'pubgpc',title:'THE SQUAD: Born to SurvIVE',kind:'PC in-game event',start:'2026-12-12T02:00:00Z',end:'2026-12-24T02:00:00Z',summary:'Team up and complete the announced lobby and compliment missions for collaboration rewards. These dates apply to PC, not console.',source:'https://pubg.com/en/news/11404',sourceLabel:'KRAFTON · THE SQUAD event schedule',timingNote:'Publisher schedule is UTC; times below are converted to IST.'},
    {id:'pubg-squad-web',game:'pubgpc',title:'THE SQUAD feat. IVE: web event',kind:'Web event',start:'2026-12-02T09:00:00Z',end:'2026-12-16T06:59:00Z',summary:'Explore the official collaboration website and its participation terms. The web event has a different schedule from the in-game missions.',source:'https://pubg.com/en/news/11404',sourceLabel:'KRAFTON · THE SQUAD web schedule',timingNote:'Publisher schedule is UTC; times below are converted to IST.'}
  ]
};

;
/* event-clock.js */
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

;
/* navigation.js */
/* Warm likely destinations without intercepting clicks or delaying native navigation. */
(() => {
  'use strict';
  function syncMotion(){let off=matchMedia('(prefers-reduced-motion: reduce)').matches;try{off=off||localStorage.getItem('nexus-motion')==='off'}catch{}document.documentElement.classList.toggle('motion-disabled',off)}
  syncMotion();
  document.addEventListener('click',event=>{if(event.target.closest('#motion-toggle'))queueMicrotask(syncMotion)});
  // Inline icons inherit the selected neon color without extra image requests.
  const icons={
    '/feed.html':'<path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 8h8M8 12h5"/>',
    '/index.html':'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    '/library.html':'<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/><path d="M6 8h1m10 0h1M6 16h1m10 0h1"/>',
    '/events.html':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-14 4h3m4 0h3"/>',
    '/career.html':'<path d="M4 21v-6h5v6m0 0V9h6v12m0 0V3h5v18M2 21h20"/>'
  };
  document.querySelectorAll('.header nav a').forEach(link=>{const path=icons[new URL(link.href,location.href).pathname];if(path&&!link.querySelector('.nav-icon'))link.insertAdjacentHTML('afterbegin',`<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`)});
  // Carry the click glow into the destination without waiting to navigate.
  const glowTimers=new WeakMap();
  function glow(link,arrival=false){clearTimeout(glowTimers.get(link));link.classList.remove('nav-activated','nav-arrived');void link.offsetWidth;link.classList.add('nav-activated');if(arrival)link.classList.add('nav-arrived');glowTimers.set(link,setTimeout(()=>link.classList.remove('nav-activated','nav-arrived'),arrival?1750:1200))}
  try{const arrival=JSON.parse(sessionStorage.getItem('nexus-nav-glow')||'null');sessionStorage.removeItem('nexus-nav-glow');if(arrival&&arrival.path===location.pathname&&Date.now()-arrival.time<8000){const active=[...document.querySelectorAll('.header nav a')].find(link=>new URL(link.href,location.href).pathname===arrival.path);if(active)glow(active,true)}}catch{}
  document.querySelectorAll('.header a[href],.header .color-menu summary').forEach(control=>{
    control.addEventListener('pointerdown',event=>{if(event.button===0)glow(control)});
    control.addEventListener('click',event=>{if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;glow(control);if(control.tagName!=='A'||control.target==='_blank')return;const url=new URL(control.href,location.href);if(url.origin===location.origin&&url.pathname!==location.pathname)try{sessionStorage.setItem('nexus-nav-glow',JSON.stringify({path:url.pathname,time:Date.now()}))}catch{}});
  });
  // Game links keep native navigation and carry their own glow into the guide.
  try{const arrival=JSON.parse(sessionStorage.getItem('nexus-game-entry')||'null');sessionStorage.removeItem('nexus-game-entry');if(arrival?.path===location.pathname&&Date.now()-arrival.time<8000)document.documentElement.classList.add('game-arrival')}catch{}
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target.closest('a[href]');if(!link||link.target==='_blank'||link.hasAttribute('download'))return;
    const url=new URL(link.href,location.href);if(url.origin!==location.origin||!/^\/games\/[a-z0-9]+\.html$/.test(url.pathname)||url.pathname===location.pathname)return;
    document.documentElement.classList.add('game-departure');
    const card=link.closest('.game-card');card?.classList.add('game-opening');
    try{sessionStorage.setItem('nexus-game-entry',JSON.stringify({path:url.pathname,time:Date.now()}))}catch{}
    setTimeout(()=>{document.documentElement.classList.remove('game-departure');card?.classList.remove('game-opening')},1400);
  });
  window.addEventListener('pageshow',()=>{document.documentElement.classList.remove('game-departure');document.querySelectorAll('.game-opening').forEach(card=>card.classList.remove('game-opening'))});
  const warmed=new Set();
  function warm(link){
    if(!link||link.target==='_blank'||link.hasAttribute('download')||navigator.connection?.saveData||/^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType||''))return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.pathname===location.pathname||!url.pathname.endsWith('.html')||warmed.has(url.pathname))return;
    warmed.add(url.pathname);const hint=document.createElement('link');hint.rel='prefetch';hint.as='document';hint.href=url.pathname;document.head.append(hint);
  }
  document.addEventListener('pointerover',e=>warm(e.target.closest?.('a[href]')),{passive:true});
  document.addEventListener('focusin',e=>warm(e.target.closest?.('a[href]')));
  document.addEventListener('touchstart',e=>warm(e.target.closest?.('a[href]')),{passive:true});
})();

;
/* training-model.js */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusTrainingModel=api})(typeof window!=='undefined'?window:this,function(){
  'use strict';
  const skills={aim:'Aim & weapon control',positioning:'Positioning & survival',teamwork:'Teamwork & objectives',consistency:'Consistency & review'};
  const drills={
    bgmi:{aim:['Control short bursts','In Training Grounds, track a moving target with one familiar rifle. Fire short bursts and reset your aim between attempts.','Count how many bursts stay centred on your target.'],positioning:['Plan one safe rotation','Before leaving each building, mark the next piece of cover and a route toward the safe zone. Practise arriving before the zone closes.','Review one rotation where you crossed open ground.'],teamwork:['Make the squad push together','Use a short enemy-location callout, wait for a teammate, and agree on which side to approach before pushing.','Note whether a teammate could support your last fight.'],consistency:['Review one decision','After a match, choose one death and write down the information you had before it. Pick one decision to change next match.','Keep a one-line note for three sessions.']},
    codm:{aim:['Centre before aiming down sights','Use Practice vs. AI or training to keep your crosshair where opponents are likely to appear. Start with one manageable rifle.','Notice how often you begin a fight already near the target.'],positioning:['Reload behind cover','Choose a small map and move between cover. After an engagement, find cover before you reload or re-enter a lane.','Review the fights lost while reloading in the open.'],teamwork:['Play one clear objective','Choose one mode. In Domination, support a capture point; in Search & Destroy, play around the bomb and your remaining teammates.','Review one round where your action supported the objective.'],consistency:['Change one variable at a time','Keep the same sensitivity and loadout for a few practice matches. Write down one repeatable issue before changing a setting.','Compare the same drill across three sessions.']},
    freefire:{aim:['Practise a controlled opening shot','In Training, keep a familiar weapon and sensitivity. Move, settle your crosshair, and fire a controlled opening burst.','Track whether your first shots start close to the target.'],positioning:['Pair movement with gloo cover','Practise moving to cover, placing a gloo wall, and healing safely. Plan your next route before leaving protection.','Review one fight where cover could have changed your options.'],teamwork:['Buy and move with your squad','In Clash Squad, discuss equipment and approach a fight together. In Battle Royale, ping a route and stay close enough to help.','Notice how often you start a fight without nearby support.'],consistency:['Review one lost round','Write down whether a lost round came from aim, cover, equipment, or timing. Work on the most repeated category next session.','Collect a short note after three matches.']},
    valorant:{aim:['Stop, then shoot','In the Range, practise stopping your movement before firing a short rifle burst. Keep your crosshair around head height.','Notice whether misses happen while you are still moving.'],positioning:['Clear one angle at a time','In a low-pressure mode, approach cover slowly enough to check likely enemy positions. Avoid exposing yourself to several angles at once.','Review a death where multiple angles could see you.'],teamwork:['Trade and manage the team economy','Tell teammates what you can buy, follow the agreed buy, and stay close enough to help with a teammate’s contact.','Review whether you could support the nearest teammate’s fight.'],consistency:['Review a single round','Use available replays or a recording to inspect one round. Identify an earlier choice rather than judging only the final shot.','Write one change to try in the next match.']},
    codpc:{aim:['Warm up centring and tracking','Use an available practice or firing-range option to track targets, switch between them, and control one familiar weapon.','Compare where your crosshair starts before each target.'],positioning:['Rotate with armour and cover','Before moving, check armour, gas, and your next cover. Choose a route that keeps your squad within supporting distance.','Review one late rotation or fight entered without armour.'],teamwork:['Ping, then push together','Share an enemy ping and wait for nearby teammates before committing. Confirm which teammate can support or revive.','Note whether your last push had supporting fire.'],consistency:['Separate repeat mistakes from bad luck','After a match, select one decision you controlled: route, armour timing, reload, or a solo push. Set a single focus for the next game.','Keep the same focus for three matches.']},
    pubgpc:{aim:['Practise recoil and leaning','In Training, use one common rifle to practise short bursts and controlled recoil. Add leaning from cover once the burst is comfortable.','Check whether your bursts stay on target at the same distance.'],positioning:['Read terrain before rotating','Choose the next cover before moving, check the blue zone, and avoid unnecessary open-field fights. Keep a route out of your position.','Review a route where terrain exposed you.'],teamwork:['Call useful information','Share a direction, landmark, and what an enemy is doing. Coordinate a covered approach instead of having teammates take separate fights.','Notice whether your callout gave the squad an actionable choice.'],consistency:['Review the fight before the shot','After a match, inspect one death and ask what you knew about terrain, sound, and nearby cover before firing.','Write one positioning change for the next session.']}
  };
  const videos={
    bgmi:{title:'BGMI training: aim, recoil & tracking drills',url:'https://www.youtube.com/watch?v=LWNY3oCSHWM',credit:'Community training guide · 2025',note:'Practise one drill at a time and check current in-game settings.',query:'BGMI beginner aim recoil training guide'},
    codm:{title:'Improve aim and consistency in COD Mobile',url:'https://www.youtube.com/watch?v=1a7sKWQKaQA',credit:'Community tutorial · 2025',note:'Use the aim drills as practice ideas; settings vary by device and patch.',query:'COD Mobile beginner aim crosshair placement guide'},
    freefire:{title:'How to use gloo walls in Free Fire',url:'https://www.youtube.com/watch?v=RKdV-8KLEGM',credit:'Soy Suco · 2024',note:'An older fundamentals tutorial; check current controls before practising.',query:'Free Fire beginner gloo wall positioning training tutorial'},
    valorant:{title:'The VALORANT ultimate guide for beginners',url:'https://www.youtube.com/watch?v=3xjpx8-2gD0',credit:'TenZ · 2024',note:'Focus on fundamentals such as movement and crosshair placement.',query:'VALORANT beginner crosshair placement movement training'},
    codpc:{title:'The fastest way to warm up in Warzone',url:'https://www.youtube.com/watch?v=-wkyyxvQMzU',credit:'dreamstrike · 2024',note:'Controller-focused fundamentals; current weapons and menus may differ.',query:'Warzone mouse keyboard beginner aim positioning guide'},
    pubgpc:{title:'How to get better at PUBG fast',url:'https://www.youtube.com/watch?v=1fXNgu1zw3M',credit:'WackyJacky101 · fundamentals archive',note:'Older game version: focus on decision-making, then check current mechanics.',query:'PUBG PC beginner recoil positioning training guide'}
  };
  function buildPlan(game,input,ranks=[]){
    if(!drills[game])throw Error('Choose a supported game.');
    const playerId=String(input.playerId||'').trim();
    if(playerId.length<2||playerId.length>64||/[\u0000-\u001f\u007f]/.test(playerId))throw Error('Enter a player ID or in-game name between 2 and 64 characters.');
    const ratings={};for(const skill of Object.keys(skills)){const value=Number(input.ratings?.[skill]);if(!Number.isInteger(value)||value<1||value>5)throw Error('Choose a confidence level from 1 to 5 for each skill.');ratings[skill]=value}
    const focus=input.focus||'auto';if(focus!=='auto'&&!skills[focus])throw Error('Choose a valid practice focus.');
    const rank=String(input.rank||'Unranked');if(rank!=='Unranked'&&!ranks.includes(rank))throw Error('Choose a rank from this game’s list.');
    const duration=Number(input.duration||30);if(![15,30,45].includes(duration))throw Error('Choose a 15, 30, or 45 minute session.');
    const matches=input.matches===''||input.matches==null?null:Number(input.matches),wins=input.wins===''||input.wins==null?null:Number(input.wins);
    if((matches===null)!==(wins===null))throw Error('Enter both recent matches and wins, or leave both blank.');
    if(matches!==null&&(!Number.isInteger(matches)||matches<1||matches>1000||!Number.isInteger(wins)||wins<0||wins>matches))throw Error('Use 1–1,000 matches and a win count between 0 and the number of matches.');
    const ordered=Object.keys(skills).sort((a,b)=>ratings[a]-ratings[b]);if(focus!=='auto'){ordered.splice(ordered.indexOf(focus),1);ordered.unshift(focus)}
    const priorities=ordered.slice(0,3).map(key=>({key,label:skills[key],rating:ratings[key],reason:key===focus?'Your chosen focus':`Self-rated confidence: ${ratings[key]} of 5`,title:drills[game][key][0],drill:drills[game][key][1],review:drills[game][key][2]}));
    const warmup=duration===15?3:5,review=duration===15?2:5,drill=duration===45?15:duration===30?10:5;
    return {profile:{playerId,rank,ratings,focus,duration,matches,wins},priorities,winRate:matches===null?null:Math.round(wins/matches*1000)/10,schedule:[{label:'Warm-up',minutes:warmup},{label:'Focused drill',minutes:drill},{label:'Apply it in a match or practice mode',minutes:duration-warmup-review-drill},{label:'Review one decision',minutes:review}]};
  }
  return {skills,drills,videos,buildPlan};
});

;
/* training-ui.js */
(() => {
  'use strict';
  const model=window.NexusTrainingModel;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const options=(values,selected)=>values.map(([value,label])=>`<option value="${esc(value)}" ${String(selected)===String(value)?'selected':''}>${esc(label)}</option>`).join('');
  const defaults={playerId:'',rank:'Unranked',ratings:{aim:3,positioning:3,teamwork:3,consistency:3},focus:'auto',duration:30,matches:'',wins:''};
  const examples={bgmi:'e.g. 5123456789',codm:'Your COD Mobile UID or name',freefire:'Your Free Fire UID or name',valorant:'e.g. Player#IN1',codpc:'Your Activision ID or in-game name',pubgpc:'Your PUBG nickname'};
  function videoMarkup(game){const video=model.videos[game.id];return `<section class="video-resources" aria-label="${esc(game.name)} gameplay videos"><div class="training-section-heading"><span class="eyebrow">WATCH. PRACTISE. REPEAT.</span><h3>Learn it. Try it. Make it yours.</h3></div><a class="watch-card" href="${video.url}" target="_blank" rel="noopener noreferrer"><span class="watch-play" aria-hidden="true">▶</span><span><strong>${esc(video.title)}</strong><small>${esc(video.credit)}</small><span>${esc(video.note)}</span></span><span class="watch-service">YouTube</span></a><a class="video-search" href="https://www.youtube.com/results?search_query=${encodeURIComponent(video.query)}" target="_blank" rel="noopener noreferrer">Find more ${esc(game.name)} improvement guides on YouTube</a><p class="training-small">External videos open on YouTube. Guides can use older game versions; choose one idea to practise, then check the current game.</p></section>`}
  function mount(game){
    const host=document.querySelector('#panel-training');if(!host)return;
    const key='nexus-player-'+game.id;let saved=null;
    try{const parsed=JSON.parse(localStorage.getItem(key)||'null');if(parsed?.profile)saved=model.buildPlan(game.id,parsed.profile,game.ranks)}catch{}
    const initial=saved?.profile||defaults;
    host.innerHTML=`<div class="training-intro"><span class="eyebrow">YOUR GAME. YOUR NEXT STEP.</span><h3>Build your personal practice plan<span>.</span></h3><p>Add your ${esc(game.name)} player ID, then tell us what you want to work on. Your plan uses your answers, not a live match-stat lookup.</p></div><form id="player-profile-form"><div class="profile-fields"><label class="profile-field">Player ID or in-game name<input id="profile-id" name="playerId" type="text" required minlength="2" maxlength="64" autocomplete="off" placeholder="${esc(examples[game.id])}" value="${esc(initial.playerId)}" aria-describedby="profile-privacy"></label><label class="profile-field">Current rank<select name="rank">${options(['Unranked',...game.ranks].map(rank=>[rank,rank]),initial.rank)}</select></label></div><p id="profile-privacy" class="training-small">Use your public player ID or display name. No passwords or account connection. Profiles are saved only in this browser when storage is available.</p><fieldset class="confidence-fields"><legend>How confident do you feel?</legend><p>These are your own ratings: 1 = learning the basics, 3 = getting comfortable, 5 = very confident.</p><div class="profile-fields">${Object.entries(model.skills).map(([skill,label])=>`<label class="profile-field">${esc(label)}<select name="${skill}">${options([[1,'1 · Learning the basics'],[2,'2 · Needs practice'],[3,'3 · Getting comfortable'],[4,'4 · Usually confident'],[5,'5 · Very confident']],initial.ratings[skill])}</select></label>`).join('')}</div></fieldset><div class="profile-fields"><label class="profile-field">Your main focus<select name="focus">${options([['auto','Help me choose'],...Object.entries(model.skills)],initial.focus)}</select></label><label class="profile-field">Practice time<select name="duration">${options([[15,'15 minutes'],[30,'30 minutes'],[45,'45 minutes']],initial.duration)}</select></label></div><details class="optional-stats"><summary>Add recent match results (optional)</summary><p>Enter results from the same game mode. We’ll calculate the win rate you entered, without comparing different games or modes.</p><div class="profile-fields"><label class="profile-field">Recent matches<input type="number" name="matches" min="1" max="1000" step="1" inputmode="numeric" value="${initial.matches??''}" placeholder="e.g. 10"></label><label class="profile-field">Wins in those matches<input type="number" name="wins" min="0" max="1000" step="1" inputmode="numeric" value="${initial.wins??''}" placeholder="e.g. 3"></label></div></details><p class="profile-error" id="profile-error" role="alert"></p><div class="profile-actions"><button class="button primary" type="submit">Create my practice plan <span aria-hidden="true">✦</span></button><button class="profile-reset" id="clear-player-profile" type="button">Clear this game’s profile</button></div><p id="training-status" class="training-small" role="status"></p></form><div id="player-plan" class="player-plan" aria-live="polite"></div>${videoMarkup(game)}`;
    const form=host.querySelector('form'),error=host.querySelector('#profile-error'),status=host.querySelector('#training-status');
    function showPlan(plan){const output=host.querySelector('#player-plan');output.innerHTML=`<section aria-labelledby="plan-title"><div class="plan-heading"><div><span class="eyebrow">BASED ON YOUR SELF-ASSESSMENT</span><h3 id="plan-title" tabindex="-1">Your next steps, ${esc(plan.profile.playerId)}</h3></div><span class="profile-rank">${esc(plan.profile.rank)}</span></div><p class="plan-explainer">Your chosen goal comes first; the other priorities use your lowest confidence ratings. These are suggested drills, not an analysis of your account or a prediction of your rank.</p>${plan.winRate!==null?`<div class="entered-stats"><strong>${plan.winRate}%</strong><span>Win rate from the ${plan.profile.matches} matches and ${plan.profile.wins} wins you entered. Self-reported results.</span></div>`:''}<div class="priority-grid">${plan.priorities.map(priority=>`<article class="priority-card"><span class="priority-label">${esc(priority.label)}</span><small>${esc(priority.reason)}</small><h4>${esc(priority.title)}</h4><p>${esc(priority.drill)}</p><div><strong>What to notice</strong><span>${esc(priority.review)}</span></div></article>`).join('')}</div><h4 class="routine-heading">Your ${plan.profile.duration}-minute session</h4><ol class="session-routine">${plan.schedule.map(step=>`<li><strong>${step.minutes} min</strong><span>${esc(step.label)}</span></li>`).join('')}</ol><p class="training-small">If a match lasts longer, finish it and review afterward. Update your answers after a few sessions to adjust the plan.</p></section>`}
    form.addEventListener('submit',event=>{
      event.preventDefault();error.textContent='';const data=new FormData(form);
      try{const plan=model.buildPlan(game.id,{playerId:data.get('playerId'),rank:data.get('rank'),focus:data.get('focus'),duration:data.get('duration'),matches:data.get('matches'),wins:data.get('wins'),ratings:Object.fromEntries(Object.keys(model.skills).map(skill=>[skill,data.get(skill)]))},game.ranks);showPlan(plan);let stored=true;try{localStorage.setItem(key,JSON.stringify({profile:plan.profile,updatedAt:new Date().toISOString()}))}catch{stored=false}status.textContent=stored?'Profile and plan saved on this device.':'Plan created for this visit. Browser storage is unavailable.';host.querySelector('#plan-title').focus({preventScroll:true});host.querySelector('#player-plan').scrollIntoView({behavior:document.body.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}catch(issue){error.textContent=issue.message}
    });
    host.querySelector('#clear-player-profile').addEventListener('click',()=>{let removed=true;try{localStorage.removeItem(key)}catch{removed=false}form.reset();form.elements.playerId.value='';form.elements.rank.value='Unranked';form.elements.focus.value='auto';form.elements.duration.value='30';form.elements.matches.value='';form.elements.wins.value='';Object.keys(model.skills).forEach(skill=>form.elements[skill].value='3');host.querySelector('#player-plan').innerHTML='';error.textContent='';status.textContent=removed?'This game’s profile has been cleared.':'The form was cleared; browser storage is unavailable.';form.elements.playerId.focus()});
    if(saved){showPlan(saved);status.textContent='Your saved profile has been restored on this device.'}
    const basics=document.querySelector('#panel-basics');if(basics)basics.insertAdjacentHTML('beforeend',videoMarkup(game));
  }
  const featured=document.querySelector('#featured-videos');if(featured){featured.innerHTML=['bgmi','valorant','pubgpc'].map(id=>{const game=window.NEXUS_GAMES.find(g=>g.id===id),video=model.videos[id];return `<article class="featured-video"><span>${esc(game.name)}</span><span class="watch-play" aria-hidden="true">▶</span><h3>${esc(video.title)}</h3><p>${esc(video.credit)}</p><a href="${video.url}" target="_blank" rel="noopener noreferrer">Watch on YouTube</a><a href="/games/${id}.html">Build a practice plan</a></article>`}).join('')}
  window.NexusTraining={mount,videoMarkup};
})();

;
/* game-effects.js */
(() => {
  'use strict';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const reduced=()=>document.body.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  let observer=null,frame=0,opening=null,scene=null;
  const sceneObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('fx-scene-visible',e.isIntersecting)),{rootMargin:'40px'});
  document.querySelectorAll('#scene,.ticker').forEach(e=>sceneObserver.observe(e));
  const themes={bgmi:{name:'Airdrop approach',model:'airdrop',caption:'A supply drop over the battleground'},codm:{name:'Signal acquired',model:'radar',caption:'A tactical signal comes into focus'},freefire:{name:'Ignite the arena',model:'fire',caption:'Energy shards rise above the arena'},valorant:{name:'Spike online',model:'spike',caption:'A tactical core powers up'},codpc:{name:'Recon uplink',model:'recon',caption:'A satellite uplink scans the drop zone'},pubgpc:{name:'Survival drop',model:'supply',caption:'A supply crate lands in the blue zone'}};
  function logoMarkup(g,guide=false){return `<span class="logo-float"><span class="logo-stack ${g.id==='bgmi'?'logo-paper':''}">${[2,1].map(i=>`<img class="logo-depth" src="/assets/${g.logo}" alt="" aria-hidden="true" style="--depth:${i}" loading="lazy">`).join('')}<img class="logo-front" ${guide?'id="guide-logo"':''} src="/assets/${g.logo}" alt="${esc(g.fullName)} official logo" loading="${guide?'eager':'lazy'}" decoding="async"></span></span>`}
  function attachCatalog(){
    observer?.disconnect();observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('fx-visible',e.isIntersecting)),{rootMargin:'80px'});
    document.querySelectorAll('.game-card').forEach(card=>{observer.observe(card);const surface=card.querySelector('.game-cover');surface.addEventListener('pointermove',e=>{if(reduced()||e.pointerType==='touch')return;cancelAnimationFrame(frame);const r=surface.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;frame=requestAnimationFrame(()=>{surface.style.setProperty('--tilt-x',`${-y*14}deg`);surface.style.setProperty('--tilt-y',`${x*18}deg`)})});surface.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);surface.style.removeProperty('--tilt-x');surface.style.removeProperty('--tilt-y')})});
  }
  function mountScene(g){
    const banner=document.querySelector('#guide-banner'),theme=themes[g.id];banner.dataset.model=theme.model;banner.style.setProperty('--game-color',g.color);
    banner.innerHTML=`<div class="scene-atmosphere" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="guide-logo-display">${logoMarkup(g,true)}<span class="scene-wordmark">${esc(theme.name)}</span></div><div class="game-diorama" role="img" aria-label="${esc(theme.caption)}. Decorative NEXUS 3D scene."><div class="diorama-orbit"></div><div class="diorama-grid"></div><div class="diorama-camera"><div class="diorama-model model-${theme.model}"><div class="cube"><i class="cube-face front"></i><i class="cube-face back"></i><i class="cube-face left"></i><i class="cube-face right"></i><i class="cube-face top"></i><i class="cube-face bottom"></i><i class="crate-bands"></i></div><div class="model-special"></div><div class="model-ring ring-one"></div><div class="model-ring ring-two"></div><div class="model-shard shard-one"></div><div class="model-shard shard-two"></div><div class="model-shard shard-three"></div></div></div><div class="diorama-shadow"></div></div><div class="scene-footer"><span>NEXUS 3D SCENE</span><button class="replay-scene" type="button">Replay animation <span aria-hidden="true">↻</span></button></div>`;
    banner.querySelector('.replay-scene').addEventListener('click',()=>playScene());
    scene=banner.querySelector('.diorama-model');sceneObserver.observe(banner);playScene();
  }
  function playScene(){if(!scene||reduced())return;scene.getAnimations().filter(a=>a.id==='scene-replay').forEach(a=>a.cancel());scene.animate([{transform:'translateY(10px) rotateY(-12deg) scale(.96)',opacity:.65},{transform:'translateY(0) rotateY(0deg) scale(1)',opacity:1}],{duration:360,easing:'ease-out',id:'scene-replay'})}
  function open(dialog,button){opening?.cancel();if(reduced())return;if(button){const card=button.closest('.game-card');card?.animate([{transform:'perspective(900px) rotateY(0) scale(1)'},{transform:'perspective(900px) rotateY(-7deg) scale(.97)'},{transform:'perspective(900px) rotateY(0) scale(1)'}],{duration:420,easing:'ease-out'})}opening=dialog.animate([{opacity:0,transform:'perspective(1400px) translateY(65px) rotateX(12deg) scale(.88)'},{opacity:1,transform:'perspective(1400px) translateY(0) rotateX(0deg) scale(1)'}],{duration:480,easing:'cubic-bezier(.16,1,.3,1)'})}
  function stop(){opening?.cancel();document.querySelectorAll('.game-card,#guide-dialog,.diorama-model').forEach(e=>e.getAnimations().forEach(a=>{if(a.id||a.effect?.getTiming().iterations!==Infinity)a.cancel()}))}
  new MutationObserver(()=>{if(reduced()){stop();cancelAnimationFrame(frame)}}).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-hidden',document.hidden));
  window.NexusFX={logoMarkup,attachCatalog,mountScene,open,stop};
})();

;
/* events-ui.js */
(() => {
  'use strict';
  const data=window.NEXUS_EVENTS,clock=window.NexusEventClock,games=window.NEXUS_GAMES;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function eventCard(e,compact=false){const game=games.find(g=>g.id===e.game),state=clock.status(e);return `<article class="event-card ${compact?'event-compact':''}" style="--event-color:${game.color}" data-event-id="${e.id}"><div class="event-card-top"><span class="event-game">${esc(game.name)}</span><span class="event-status status-${state.key}">${esc(state.label)}</span></div><span class="event-kind">${esc(e.kind)}</span><h3>${esc(e.title)}</h3><p>${esc(e.summary)}</p><dl class="event-dates"><div><dt>STARTS</dt><dd>${e.start?`<time datetime="${e.start}">${esc(clock.format(e.start))}</time>`:'Not announced'}</dd></div><div><dt>ENDS</dt><dd>${e.end?`<time datetime="${e.end}">${esc(clock.format(e.end))}</time>`:'Not announced'}</dd></div></dl><p class="event-timing">${esc(e.timingNote||(clock.dateOnly(e.start)?'Calendar dates announced; exact opening and closing times were not stated.':'Exact times shown in India Standard Time (IST).'))}</p><div class="event-card-bottom"><span>${esc(state.detail)}</span><a href="${esc(e.source)}" target="_blank" rel="noopener noreferrer">${esc(e.sourceLabel)}</a></div></article>`}
  function renderGuide(id){const host=document.querySelector('#panel-events');if(!host)return;const items=data.items.filter(e=>e.game===id).sort((a,b)=>(clock.boundary(a.start)??Infinity)-(clock.boundary(b.start)??Infinity));host.innerHTML=`<div class="guide-event-heading"><h3>What’s happening in this game</h3><span>Checked ${clock.format(data.checkedOn)}</span></div><p class="event-editorial-note">Official announcements, with start and end dates where published. End dates are never estimated. This is a checked snapshot, not a live publisher feed.</p><div class="guide-events">${items.map(e=>eventCard(e,true)).join('')}</div>`}
  function next(id){const list=clock.filter(data.items,id,'upcoming');return list[0]||null}
  function preview(id){const e=next(id);return e?`<span class="card-event-preview"><span>COMING UP</span>${esc(e.title)}<small>${e.start?esc(clock.format(e.start)):'Date not announced'}</small></span>`:''}
  const host=document.querySelector('#event-board');
  if(host){let game='all',view='upcoming';const select=document.querySelector('#event-game');select.innerHTML='<option value="all">All games</option>'+games.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('');function render(){const items=clock.filter(data.items,game,view);host.innerHTML=items.length?items.map(e=>eventCard(e)).join(''):'<div class="events-empty"><h3>No announcements in this view.</h3><p>Try all announcements, or check the publisher’s official news for new dates.</p></div>';document.querySelector('#events-count').textContent=`${items.length} ${items.length===1?'announcement':'announcements'}`}
    select.addEventListener('change',()=>{game=select.value;render()});document.querySelectorAll('[data-event-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.eventView;document.querySelectorAll('[data-event-view]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});render()}));render();setInterval(()=>{if(!document.hidden)render()},60000)
  }
  window.NexusEvents={renderGuide,preview,eventCard};
})();

;
/* academy.js */
(() => {
  'use strict';
  const games=window.NEXUS_GAMES;
  const q=s=>document.querySelector(s);
  const all=s=>[...document.querySelectorAll(s)];
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const external=(url,label)=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
  const icons={mobile:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 5h4m-3 14h2"/></svg>',pc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 22h8m-4-5v5M2 13h20"/></svg>'};
  let platform='all',openedGame=null,opener=null;
  const dialog=q('#guide-dialog');const standalone=document.body.dataset.game;const isModal=dialog?.tagName==='DIALOG';
  if(!dialog)return;
  let progress={};
  try{const stored=JSON.parse(localStorage.getItem('nexus-learning')||'{}');if(stored&&typeof stored==='object'&&!Array.isArray(stored))progress=stored}catch{}
  function saveProgress(){try{localStorage.setItem('nexus-learning',JSON.stringify(progress))}catch{}}
  function card(g){const href='/games/'+g.id+'.html';return `<article class="game-card" data-game="${g.id}" style="--game-color:${g.color}"><a class="game-cover" href="${href}" data-guide="${g.id}" aria-label="Open 3D ${escape(g.name)} game guide"><img src="/assets/${g.cover}" alt="${escape(g.fullName)} official artwork" width="600" height="340" loading="lazy" decoding="async"><div class="image-fallback" aria-hidden="true"></div><span class="platform-chip">${g.platform==='pc'?'PC':'MOBILE'}</span><div class="game-logo">${window.NexusFX.logoMarkup(g)}</div></a><div class="game-content"><span class="game-genre">${escape(g.genre)}</span><h4><a href="${href}">${escape(g.name)}</a></h4><p>${escape(g.description)}</p>${window.NexusEvents.preview(g.id)}<div class="card-actions"><a class="button" data-guide="${g.id}" href="${href}" aria-label="Read ${escape(g.name)} beginner guide">Beginner guide <span aria-hidden="true">+</span></a><a class="download-small" href="${escape(g.download)}" target="_blank" rel="noopener noreferrer">${escape(g.downloadLabel)}</a></div></div></article>`}
  function renderCatalog(){
    if(!q('#catalogs'))return;
    const term=q('#game-search').value.trim().toLowerCase();
    const visible=games.filter(g=>(platform==='all'||g.platform===platform)&&[g.name,g.fullName,g.genre,g.platform].some(v=>v.toLowerCase().includes(term)));
    q('#catalogs').innerHTML=['mobile','pc'].map(p=>{const group=visible.filter(g=>g.platform===p);return group.length?`<section class="catalog" aria-labelledby="${p}-title"><div class="catalog-heading"><span class="platform-symbol">${icons[p]}</span><h3 id="${p}-title">${p==='mobile'?'Mobile games':'PC games'}</h3><span>${group.length} ${group.length===1?'game':'games'} · Beginner guides</span></div><div class="catalog-grid">${group.map(card).join('')}</div></section>`:''}).join('');
    q('#empty-state').hidden=visible.length!==0;q('#search-status').textContent=`${visible.length} games found`;
    window.NexusFX.attachCatalog();
    all('.game-cover>img').forEach(img=>img.addEventListener('error',()=>{img.hidden=true},{once:true}));
  }
  all('[data-platform]').forEach(b=>b.addEventListener('click',()=>{platform=b.dataset.platform;all('[data-platform]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});renderCatalog()}));
  q('#game-search')?.addEventListener('input',renderCatalog);
  q('#clear-search')?.addEventListener('click',()=>{q('#game-search').value='';q('[data-platform="all"]').click();q('#game-search').focus()});
  function rankList(g){return `<ol class="guide-ranks" aria-label="${escape(g.name)} ranks, lowest to highest">${g.ranks.map(r=>`<li>${escape(r)}</li>`).join('')}</ol>`}
  function sources(items){return items.map(([label,url])=>external(url,label)).join('')}
  function updateProgress(){const g=openedGame;if(!g)return;const completed=g.steps.filter((_,i)=>progress[g.id]?.[i]===true).length;q('#learning-count').textContent=`${completed} of ${g.steps.length} completed`;q('#learning-progress').value=completed}
  function selectTab(name,focus=false){all('[data-tab]').forEach(b=>{const active=b.dataset.tab===name;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;q('#panel-'+b.dataset.tab).hidden=!active;if(active&&focus)b.focus()})}
  all('[data-tab]').forEach(b=>{b.addEventListener('click',()=>selectTab(b.dataset.tab));b.addEventListener('keydown',e=>{const tabs=all('[data-tab]');let i=tabs.indexOf(b);if(e.key==='ArrowRight')i=(i+1)%tabs.length;else if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;e.preventDefault();selectTab(tabs[i].dataset.tab,true)})});
  function openGuide(id,button=null,tab='overview'){
    const g=games.find(g=>g.id===id);if(!g||!dialog)return;openedGame=g;opener=button;
    q('#guide-title').textContent=g.fullName;q('#guide-intro').textContent=g.tagline;q('#guide-genre').textContent=`${g.platform==='pc'?'PC':'MOBILE'} / ${g.genre.toUpperCase()}`;
    window.NexusFX.mountScene(g);
    q('#guide-banner').style.backgroundImage=`url("/assets/${g.cover}")`;q('#guide-banner').dataset.game=g.id;q('#guide-logo').src='/assets/'+g.logo;q('#guide-logo').alt=g.fullName+' official logo';
    q('#panel-overview').innerHTML=`<p>${escape(g.overview)}</p><dl class="quick-facts"><div><dt>Your objective</dt><dd>${escape(g.objective)}</dd></div><div><dt>Where to start</dt><dd>${escape(g.startMode)}</dd></div></dl><h3 class="guide-subtitle">Get comfortable with the controls</h3><p class="controls-line">${escape(g.controls)}</p><div class="practice-box"><strong>Your first-session goal</strong><p>${escape(g.practice)}</p></div>`;
    q('#panel-basics').innerHTML=`<div class="guide-progress"><span>Your starter checklist</span><span id="learning-count"></span></div><progress id="learning-progress" max="${g.steps.length}" value="0" aria-label="Beginner checklist progress"></progress>${g.steps.map(([title,body],i)=>`<label class="learning-step"><input type="checkbox" data-step="${i}" ${progress[g.id]?.[i]===true?'checked':''}><span><strong>${escape(title)}</strong><small>${escape(body)}</small></span></label>`).join('')}<p class="checked-note">Checklist progress is saved on this device when browser storage is available.</p><h3 class="guide-subtitle">Common beginner mistakes</h3><ul class="mistake-list">${g.mistakes.map(t=>`<li>${escape(t)}</li>`).join('')}</ul><div class="practice-box"><strong>A small practice plan</strong><p>${escape(g.practice)}</p></div>`;
    q('#panel-ranks').innerHTML=`<div class="rank-mode-label">${escape(g.rankMode.toUpperCase())} · LOWEST TO HIGHEST</div><p>${escape(g.rankSummary)}</p>${rankList(g)}<div class="source-links">${sources(g.rankSources)}</div><p class="rank-footnote">Learn in unranked first. Rank thresholds, promotion missions, and playlist availability can change. Check the current in-game season screen before you start your climb.</p>`;
    q('#guide-download-link').href=g.download;q('#guide-download-link').textContent=g.downloadLabel;q('#guide-official').href=g.official;q('#guide-store-note').textContent=g.note;
    q('#guide-alternative').innerHTML=g.alternative?`<a class="alt-download" href="${escape(g.alternative[1])}" target="_blank" rel="noopener noreferrer">${escape(g.alternative[0])}</a>`:'';
    q('#guide-sources').innerHTML=sources(g.sources);window.NexusEvents.renderGuide(g.id);window.NexusTraining.mount(g);
    all('[data-step]').forEach(box=>box.addEventListener('change',()=>{if(!progress[g.id]||typeof progress[g.id]!=='object')progress[g.id]={};progress[g.id][box.dataset.step]=box.checked;saveProgress();updateProgress()}));updateProgress();selectTab(tab);
    if(isModal){if(!dialog.open)dialog.showModal();window.NexusFX.open(dialog,button)}dialog.scrollTop=0;
    if(isModal)history.replaceState(null,'',`#guide/${g.id}`);
  }
  q('.dialog-close')?.addEventListener('click',()=>{window.NexusFX.stop();dialog.close()});
  dialog.addEventListener('click',e=>{if(!isModal||e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
  dialog.addEventListener('close',()=>{if(location.hash.startsWith('#guide/'))history.replaceState(null,'','#worlds');opener?.focus({preventScroll:true});openedGame=null});
  const rankSelect=q('#rank-game');if(rankSelect){rankSelect.innerHTML=games.map(g=>`<option value="${g.id}">${escape(g.name)}</option>`).join('');
  function selectRank(g,i){all('[data-rank]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.rank)===i)));q('#selected-rank-level').textContent=`TIER ${i+1} OF ${g.ranks.length}`;q('#selected-rank-name').textContent=g.ranks[i];const ratio=i/(g.ranks.length-1);q('#selected-rank-tip').textContent=i===g.ranks.length-1?'The top of this ladder. Entry and leaderboard rules depend on the game and season.':ratio<.34?'Build the basics: comfortable controls, useful cover, and a clear understanding of the objective.':ratio<.7?'Build consistency: plan your movement, communicate clearly, and review decisions after each session.':'Refine teamwork: manage resources, adapt to opponents, and make calm decisions under pressure.';q('.rank-emblem').style.filter=`hue-rotate(${i*14}deg)`}
  function renderRanks(){const g=games.find(x=>x.id===rankSelect.value);q('#rank-mode').textContent=g.rankMode;q('#rank-summary').textContent=g.rankSummary;q('#rank-ladder').innerHTML=g.ranks.map((r,i)=>`<button data-rank="${i}" aria-pressed="false">${escape(r)}</button>`).join('');q('#rank-sources').innerHTML=sources(g.rankSources);all('[data-rank]').forEach(b=>b.addEventListener('click',()=>selectRank(g,Number(b.dataset.rank))));selectRank(g,0)}
  rankSelect.addEventListener('change',renderRanks);renderRanks();}renderCatalog();
  function readRoute(){const match=location.hash.match(/^#guide\/([a-z0-9]+)$/);if(match&&!standalone){location.replace('/games/'+match[1]+'.html')}else if(isModal&&dialog.open)dialog.close()}
  window.addEventListener('hashchange',readRoute);if(standalone)openGuide(standalone);else readRoute();
})();

;
/* scroll-motion.js */
(() => {
  'use strict';
  const main=document.querySelector('main');if(!main)return;
  const selector='.hero-copy,.hero-bottom,.page-heading,.section-top,.ticker,.catalog-heading,.library-toolbar,.library-note,.game-card,.event-card,.event-controls,.event-snapshot,.event-editorial-note,.event-board-note,.journey-grid>article,.video-card,.video-grid>article,.rank-toolbar,.rank-layout,.rank-footnote,.glossary>div:first-child,.glossary-list>details,.challenge-copy,.reaction-panel,.reaction,.personal-best,.about>div,.about>.brand-mark,.about>.button,.guide-panel>h3,.guide-panel>p,.guide-panel>ul,.learning-step,.quick-facts>div,.practice-box,.training-intro,.training-section-heading,.profile-fields,.profile-privacy,.training-small,.watch-card,.guide-download,.source-links,.checked-note';
  const native=CSS.supports('animation-timeline: view()');
  const observer=native?null:new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('scroll-in-view',entry.isIntersecting)),{threshold:0,rootMargin:'-12px 0px'});
  function attach(root){const elements=[...(root.matches?.(selector)?[root]:[]),...root.querySelectorAll(selector)];elements.forEach(element=>{if(element.classList.contains('scroll-reveal')||element.parentElement.closest('.scroll-reveal'))return;element.classList.add('scroll-reveal');if(observer){const rect=element.getBoundingClientRect();element.classList.toggle('scroll-in-view',rect.bottom>12&&rect.top<innerHeight-12);observer.observe(element)}})}
  attach(main);
  // Catalog filters and game tabs create new content after initial load.
  new MutationObserver(records=>records.forEach(record=>{record.removedNodes.forEach(node=>{if(node.nodeType===1){observer?.unobserve(node);node.querySelectorAll('.scroll-reveal').forEach(element=>observer?.unobserve(element))}});record.addedNodes.forEach(node=>{if(node.nodeType===1)attach(node)})})).observe(main,{childList:true,subtree:true});
})();

;
/* locales.js */
/* Local translations. Game names, ranks, IDs and publisher titles remain original. */
window.NEXUS_LOCALES={
  languages:[['en','English'],['hi','हिन्दी'],['ta','தமிழ்'],['te','తెలుగు'],['kn','ಕನ್ನಡ'],['ml','മലയാളം']],
  quickStart:{
    bgmi:['Land, collect equipment, and stay in the safe zone. The last surviving player or squad wins. Begin in Training Grounds and practise using cover.','उतरें, सामान जुटाएँ और सुरक्षित क्षेत्र में रहें. आखिरी बचा खिलाड़ी या दल जीतता है. ट्रेनिंग ग्राउंड से शुरू करें और कवर का अभ्यास करें.','தரையிறங்கி உபகரணங்களைச் சேகரித்து பாதுகாப்பான பகுதியில் இருங்கள். கடைசியாக உயிர்வாழும் வீரர் அல்லது அணி வெல்லும். பயிற்சித் தளத்தில் தொடங்கி மறைவுகளைப் பயன்படுத்தப் பழகுங்கள்.','దిగి సామగ్రిని సేకరించి సురక్షిత ప్రాంతంలో ఉండండి. చివరిగా బతికున్న ఆటగాడు లేదా జట్టు గెలుస్తుంది. ట్రైనింగ్ గ్రౌండ్స్‌లో ప్రారంభించి కవర్ ఉపయోగించడం సాధన చేయండి.','ಇಳಿದು ಉಪಕರಣಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ ಸುರಕ್ಷಿತ ವಲಯದಲ್ಲಿರಿ. ಕೊನೆಯವರೆಗೆ ಉಳಿಯುವ ಆಟಗಾರ ಅಥವಾ ತಂಡ ಗೆಲ್ಲುತ್ತದೆ. ತರಬೇತಿ ಮೈದಾನದಲ್ಲಿ ಆರಂಭಿಸಿ ಅಡಗುತಾಣ ಬಳಸಲು ಕಲಿಯಿರಿ.','ഇറങ്ങി ഉപകരണങ്ങൾ ശേഖരിച്ച് സുരക്ഷിത മേഖലയിലിരിക്കുക. അവസാനം ശേഷിക്കുന്ന കളിക്കാരനോ ടീമോ ജയിക്കും. ട്രെയിനിംഗ് ഗ്രൗണ്ടിൽ തുടങ്ങി മറകൾ ഉപയോഗിക്കാൻ പരിശീലിക്കൂ.'],
    codm:['Learn team objectives in multiplayer or survival in battle royale. Start with Practice vs AI, learn one weapon, and stay close to your team.','मल्टीप्लेयर में टीम के लक्ष्य या बैटल रॉयल में बचाव सीखें. Practice vs AI से शुरू करें, एक हथियार सीखें और टीम के साथ रहें.','மல்டிபிளேயரில் அணி இலக்குகளையும் பேட்டில் ராயலில் உயிர்வாழ்வதையும் கற்கவும். Practice vs AI இல் தொடங்கி ஒரு ஆயுதத்தைப் பழகி அணியுடன் இருங்கள்.','మల్టీప్లేయర్‌లో జట్టు లక్ష్యాలను లేదా బ్యాటిల్ రాయల్‌లో బతకడం నేర్చుకోండి. Practice vs AI తో ప్రారంభించి ఒక ఆయుధాన్ని నేర్చుకుని జట్టుతో ఉండండి.','ಮಲ್ಟಿಪ್ಲೇಯರ್‌ನಲ್ಲಿ ತಂಡದ ಗುರಿಗಳನ್ನು ಅಥವಾ ಬ್ಯಾಟಲ್ ರಾಯಲ್‌ನಲ್ಲಿ ಬದುಕುಳಿಯಲು ಕಲಿಯಿರಿ. Practice vs AI ನಲ್ಲಿ ಆರಂಭಿಸಿ ಒಂದು ಆಯುಧ ಕಲಿತು ತಂಡದೊಡನೆ ಇರಿ.','മൾട്ടിപ്ലെയറിൽ ടീം ലക്ഷ്യങ്ങളും ബാറ്റിൽ റോയലിൽ അതിജീവനവും പഠിക്കൂ. Practice vs AI ൽ തുടങ്ങി ഒരു ആയുധം പരിശീലിച്ച് ടീമിനൊപ്പം നിൽക്കൂ.'],
    freefire:['Survive battle royale or win rounds with your Clash Squad team. Start in Training, learn movement and cover, and practise before ranked play.','बैटल रॉयल में बचें या Clash Squad में टीम के साथ राउंड जीतें. ट्रेनिंग से शुरू करें, मूवमेंट और कवर सीखें और रैंक्ड से पहले अभ्यास करें.','பேட்டில் ராயலில் உயிர்வாழுங்கள் அல்லது Clash Squad அணியுடன் சுற்றுகளை வெல்லுங்கள். Training இல் தொடங்கி நகர்வு, மறைவு ஆகியவற்றைப் பழகிய பிறகு தரவரிசைப் போட்டியில் ஆடுங்கள்.','బ్యాటిల్ రాయల్‌లో బతకండి లేదా Clash Squad జట్టుతో రౌండ్‌లు గెలవండి. Training లో ప్రారంభించి కదలిక, కవర్ నేర్చుకుని ర్యాంక్డ్ ముందు సాధన చేయండి.','ಬ್ಯಾಟಲ್ ರಾಯಲ್‌ನಲ್ಲಿ ಬದುಕುಳಿಯಿರಿ ಅಥವಾ Clash Squad ತಂಡದೊಂದಿಗೆ ಸುತ್ತುಗಳನ್ನು ಗೆಲ್ಲಿ. Training ನಲ್ಲಿ ಆರಂಭಿಸಿ ಚಲನೆ ಮತ್ತು ಅಡಗುತಾಣ ಕಲಿತು ರ್ಯಾಂಕ್ಡ್ ಮೊದಲು ಅಭ್ಯಾಸ ಮಾಡಿ.','ബാറ്റിൽ റോയലിൽ അതിജീവിക്കൂ അല്ലെങ്കിൽ Clash Squad ടീമിനൊപ്പം റൗണ്ടുകൾ ജയിക്കൂ. Training ൽ തുടങ്ങി ചലനവും മറകളും പഠിച്ച് റാങ്ക്ഡ് കളിക്കും മുമ്പ് പരിശീലിക്കൂ.'],
    valorant:['Two teams of five attack or defend a site. Learn to plant or defuse the Spike, stop before firing, and practise in the Range before unranked matches.','पाँच-पाँच खिलाड़ियों की टीमें हमला या बचाव करती हैं. Spike लगाना या निष्क्रिय करना सीखें, गोली चलाने से पहले रुकें और अनरैंक्ड से पहले Range में अभ्यास करें.','ஐந்து பேர் கொண்ட அணிகள் தாக்குகின்றன அல்லது பாதுகாக்கின்றன. Spike வைப்பதையும் செயலிழக்கச் செய்வதையும் கற்கவும். சுடுமுன் நின்று Range இல் பயிற்சி செய்து தரவரிசையற்ற போட்டிகளில் தொடங்குங்கள்.','ఐదుగురు ఉన్న రెండు జట్లు దాడి లేదా రక్షణ చేస్తాయి. Spike అమర్చడం లేదా నిర్వీర్యం చేయడం నేర్చుకోండి. కాల్చే ముందు ఆగి అన్‌ర్యాంక్డ్‌కు ముందు Range లో సాధన చేయండి.','ಐವರ ಎರಡು ತಂಡಗಳು ದಾಳಿ ಅಥವಾ ರಕ್ಷಣೆ ಮಾಡುತ್ತವೆ. Spike ಇರಿಸಲು ಅಥವಾ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲು ಕಲಿಯಿರಿ. ಗುಂಡು ಹಾರಿಸುವ ಮೊದಲು ನಿಂತು ಅನ್‌ರ್ಯಾಂಕ್ಡ್ ಮೊದಲು Range ನಲ್ಲಿ ಅಭ್ಯಾಸ ಮಾಡಿ.','അഞ്ചുപേർ വീതമുള്ള ടീമുകൾ ആക്രമിക്കുകയോ പ്രതിരോധിക്കുകയോ ചെയ്യുന്നു. Spike സ്ഥാപിക്കാനും നിർവീര്യമാക്കാനും പഠിക്കൂ. വെടിവയ്ക്കും മുമ്പ് നിൽക്കൂ; അൺറാങ്ക്ഡ് മത്സരങ്ങൾക്ക് മുമ്പ് Range ൽ പരിശീലിക്കൂ.'],
    codpc:['Warzone is a battle royale: gather gear, restore armour, and move ahead of the gas. Learn your playlist’s respawn rules and stay within supporting distance of your squad.','Warzone में सामान जुटाएँ, आर्मर भरें और गैस से आगे रहें. अपने मोड के दोबारा आने के नियम समझें और टीम की मदद करने की दूरी पर रहें.','Warzone இல் உபகரணங்களைச் சேகரித்து கவசத்தை நிரப்பி வாயு வலயத்திற்கு முன் நகருங்கள். தேர்ந்த முறையின் மீள்நுழைவு விதிகளை அறிந்து அணிக்கு உதவக்கூடிய தூரத்தில் இருங்கள்.','Warzone లో సామగ్రి సేకరించి ఆర్మర్ నింపుకుని గ్యాస్ కంటే ముందుకు కదలండి. మీ మోడ్‌లో తిరిగి వచ్చే నియమాలు తెలుసుకుని జట్టుకు సాయం చేసే దూరంలో ఉండండి.','Warzone ನಲ್ಲಿ ಸಾಮಗ್ರಿ ಸಂಗ್ರಹಿಸಿ ಕವಚ ತುಂಬಿ ಅನಿಲದಿಂದ ಮುಂದೆ ಸಾಗಿ. ನಿಮ್ಮ ಮೋಡ್‌ನ ಮರುಪ್ರವೇಶ ನಿಯಮ ಕಲಿತು ತಂಡಕ್ಕೆ ನೆರವಾಗುವಷ್ಟು ಹತ್ತಿರ ಇರಿ.','Warzone ൽ ഉപകരണങ്ങൾ ശേഖരിച്ച് ആർമർ നിറച്ച് വാതകമേഖലയ്ക്ക് മുമ്പേ നീങ്ങൂ. മോഡിലെ തിരിച്ചുവരവ് നിയമങ്ങൾ പഠിച്ച് ടീമിനെ സഹായിക്കാവുന്ന അകലത്തിൽ നിൽക്കൂ.'],
    pubgpc:['Collect supplies and survive the shrinking blue zone. Begin with Basic Training and AI Training, practise recoil and leaning, and use covered routes in normal matches.','सामान जुटाएँ और सिकुड़ते नीले क्षेत्र से बचें. Basic Training और AI Training से शुरू करें, रीकॉइल और झुकना सीखें और सामान्य मैच में कवर वाले रास्ते चुनें.','பொருட்களைச் சேகரித்து சுருங்கும் நீல வலயத்திலிருந்து தப்புங்கள். Basic Training மற்றும் AI Training இல் தொடங்கி பின்னுதைப்பு, சாய்தல் ஆகியவற்றைப் பழகி பாதுகாப்பான பாதைகளில் செல்லுங்கள்.','సామగ్రి సేకరించి కుంచించుకునే బ్లూ జోన్ నుంచి బతకండి. Basic Training మరియు AI Training తో ప్రారంభించి రీకాయిల్, వంగడం సాధన చేసి సాధారణ మ్యాచ్‌లలో కవర్ ఉన్న దారుల్లో వెళ్లండి.','ಸಾಮಗ್ರಿ ಸಂಗ್ರಹಿಸಿ ಕುಗ್ಗುವ ನೀಲಿ ವಲಯದಿಂದ ಬದುಕುಳಿಯಿರಿ. Basic Training ಮತ್ತು AI Training ನಲ್ಲಿ ಆರಂಭಿಸಿ ಹಿಮ್ಮೆಟ್ಟುವಿಕೆ ಮತ್ತು ಬಾಗುವಿಕೆ ಅಭ್ಯಾಸ ಮಾಡಿ ಸಾಮಾನ್ಯ ಪಂದ್ಯಗಳಲ್ಲಿ ಸುರಕ್ಷಿತ ದಾರಿ ಬಳಸಿ.','സാധനങ്ങൾ ശേഖരിച്ച് ചുരുങ്ങുന്ന നീലമേഖലയിൽ അതിജീവിക്കൂ. Basic Training, AI Training എന്നിവയിൽ തുടങ്ങി റീകോയിലും ചാഞ്ഞുനിൽക്കലും പരിശീലിച്ച് സാധാരണ മത്സരങ്ങളിൽ മറയുള്ള വഴികൾ ഉപയോഗിക്കൂ.']
  },
  rows:[
    ['Sign in','साइन इन करें','உள்நுழையவும்','సైన్ ఇన్ చేయండి','ಸೈನ್ ಇನ್ ಮಾಡಿ','സൈൻ ഇൻ ചെയ്യൂ'],
    ['Sign out','साइन आउट करें','வெளியேறவும்','సైన్ అవుట్ చేయండి','ಸೈನ್ ಔಟ್ ಮಾಡಿ','സൈൻ ഔട്ട് ചെയ്യൂ'],
    ['Create account','खाता बनाएँ','கணக்கை உருவாக்கவும்','ఖాతాను సృష్టించండి','ಖಾತೆ ತೆರೆಯಿರಿ','അക്കൗണ്ട് സൃഷ്ടിക്കൂ'],
    ['My account','मेरा खाता','எனது கணக்கு','నా ఖాతా','ನನ್ನ ಖಾತೆ','എന്റെ അക്കൗണ്ട്'],
    ['Admin sign-in','एडमिन साइन इन','நிர்வாகி உள்நுழைவு','అడ్మిన్ సైన్ ఇన్','ನಿರ್ವಾಹಕ ಸೈನ್ ಇನ್','അഡ്മിൻ സൈൻ ഇൻ'],
    ['Email address','ईमेल पता','மின்னஞ்சல் முகவரி','ఇమెయిల్ చిరునామా','ಇಮೇಲ್ ವಿಳಾಸ','ഇമെയിൽ വിലാസം'],
    ['Password','पासवर्ड','கடவுச்சொல்','పాస్‌వర్డ్','ಪಾಸ್‌ವರ್ಡ್','പാസ്‌വേഡ്'],
    ['Confirm password','पासवर्ड दोबारा लिखें','கடவுச்சொல்லை உறுதிசெய்யவும்','పాస్‌వర్డ్ నిర్ధారించండి','ಪಾಸ್‌ವರ್ಡ್ ಖಚಿತಪಡಿಸಿ','പാസ്‌വേഡ് ഉറപ്പാക്കൂ'],
    ['Display name','दिखने वाला नाम','காட்சிப் பெயர்','కనిపించే పేరు','ಪ್ರದರ್ಶನ ಹೆಸರು','പ്രദർശന നാമം'],
    ['Forgot password?','पासवर्ड भूल गए?','கடவுச்சொல்லை மறந்துவிட்டீர்களா?','పాస్‌వర్డ్ మర్చిపోయారా?','ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?','പാസ്‌വേഡ് മറന്നോ?'],
    ['Send reset link','रीसेट लिंक भेजें','மீட்டமைப்பு இணைப்பை அனுப்பு','రీసెట్ లింక్ పంపండి','ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಕಳುಹಿಸಿ','റീസെറ്റ് ലിങ്ക് അയയ്ക്കൂ'],
    ['Back to sign in','साइन इन पर वापस जाएँ','உள்நுழைவுக்குத் திரும்பவும்','సైన్ ఇన్‌కు తిరిగి వెళ్లండి','ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ','സൈൻ ഇന്നിലേക്ക് മടങ്ങൂ'],
    ['Update password','पासवर्ड बदलें','கடவுச்சொல்லைப் புதுப்பிக்கவும்','పాస్‌వర్డ్ మార్చండి','ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ','പാസ്‌വേഡ് മാറ്റൂ'],
    ['New password','नया पासवर्ड','புதிய கடவுச்சொல்','కొత్త పాస్‌వర్డ్','ಹೊಸ ಪಾಸ್‌ವರ್ಡ್','പുതിയ പാസ്‌വേഡ്'],
    ['Confirm new password','नया पासवर्ड दोबारा लिखें','புதிய கடவுச்சொல்லை உறுதிசெய்யவும்','కొత్త పాస్‌వర్డ్ నిర్ధారించండి','ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಖಚಿತಪಡಿಸಿ','പുതിയ പാസ്‌വേഡ് ഉറപ്പാക്കൂ'],
    ['WELCOME TO','स्वागत है —','நல்வரவு —','స్వాగతం —','ಸ್ವಾಗತ —','സ്വാഗതം —'],
    ['PLAY BETTER','बेहतर खेलें','சிறப்பாக விளையாடுங்கள்','మెరుగ్గా ఆడండి','ಉತ್ತಮವಾಗಿ ಆಡಿ','മികച്ച രീതിയിൽ കളിക്കാം'],
    ['Explore 360°','360° में देखें','360° பார்க்கவும்','360° చూడండి','360° ವೀಕ್ಷಿಸಿ','360° കാണൂ'],
    ['Pause 360° rotation','360° घूमना रोकें','360° சுழற்சியை நிறுத்து','360° తిప్పడం ఆపు','360° ತಿರುಗುವಿಕೆ ನಿಲ್ಲಿಸಿ','360° തിരിയുന്നത് നിർത്തൂ'],
    ['NO EXPERIENCE NEEDED. JUST CURIOSITY.','अनुभव ज़रूरी नहीं. बस जिज्ञासा रखें.','அனுபவம் தேவையில்லை. ஆர்வம் போதும்.','అనుభవం అవసరం లేదు. ఆసక్తి చాలు.','ಅನುಭವ ಬೇಕಿಲ್ಲ. ಆಸಕ್ತಿ ಸಾಕು.','പരിചയം വേണ്ട. ജിജ്ഞാസ മതി.'],
    ['Find your way into gaming','गेमिंग में अपना रास्ता खोजें','விளையாட்டு உலகில் உங்கள் பாதையைக் கண்டறியுங்கள்','గేమింగ్‌లో మీ దారిని కనుగొనండి','ಗೇಮಿಂಗ್‌ನಲ್ಲಿ ನಿಮ್ಮ ದಾರಿಯನ್ನು ಕಂಡುಕೊಳ್ಳಿ','ഗെയിമിംഗിൽ നിങ്ങളുടെ വഴി കണ്ടെത്തൂ'],
    ['Never miss the next drop','अगला इवेंट न चूकें','அடுத்த நிகழ்வைத் தவறவிடாதீர்கள்','తదుపరి ఈవెంట్‌ను మిస్ అవ్వకండి','ಮುಂದಿನ ಈವೆಂಟ್ ತಪ್ಪಿಸಿಕೊಳ್ಳಬೇಡಿ','അടുത്ത ഇവന്റ് നഷ്ടപ്പെടുത്തരുത്'],
    ['Your next event starts here','आपका अगला इवेंट यहाँ से शुरू होता है','உங்கள் அடுத்த நிகழ்வு இங்கே தொடங்குகிறது','మీ తదుపరి ఈవెంట్ ఇక్కడ ప్రారంభమవుతుంది','ನಿಮ್ಮ ಮುಂದಿನ ಈವೆಂಟ್ ಇಲ್ಲಿ ಆರಂಭವಾಗುತ್ತದೆ','നിങ്ങളുടെ അടുത്ത ഇവന്റ് ഇവിടെ തുടങ്ങുന്നു'],
    ['Every rank has a story','हर रैंक की एक कहानी है','ஒவ்வொரு தரவரிசைக்கும் ஒரு கதை உண்டு','ప్రతి ర్యాంక్‌కు ఒక కథ ఉంది','ಪ್ರತಿ ಶ್ರೇಣಿಗೂ ಒಂದು ಕಥೆಯಿದೆ','ഓരോ റാങ്കിനും ഒരു കഥയുണ്ട്'],
    ['Build skills. Then build a path','कौशल सीखें. फिर अपना रास्ता बनाएँ','திறன்களை வளர்த்து உங்கள் பாதையை உருவாக்குங்கள்','నైపుణ్యాలు పెంచుకుని మీ దారిని నిర్మించుకోండి','ಕೌಶಲ್ಯ ಬೆಳೆಸಿ ನಿಮ್ಮ ದಾರಿ ರೂಪಿಸಿಕೊಳ್ಳಿ','കഴിവുകൾ വളർത്തി നിങ്ങളുടെ വഴി ഒരുക്കൂ'],
    ['Aim & weapon control','निशाना और हथियार का कंट्रोल','குறி மற்றும் ஆயுதக் கட்டுப்பாடு','గురి మరియు ఆయుధ నియంత్రణ','ಗುರಿ ಮತ್ತು ಆಯುಧ ನಿಯಂತ್ರಣ','ലക്ഷ്യവും ആയുധനിയന്ത്രണവും'],
    ['Positioning & survival','स्थिति और बचाव','நிலை மற்றும் உயிர்வாழ்தல்','స్థానం మరియు బతకడం','ಸ್ಥಾನ ಮತ್ತು ಬದುಕುಳಿಯುವಿಕೆ','സ്ഥാനവും അതിജീവനവും'],
    ['Teamwork & objectives','टीमवर्क और लक्ष्य','குழுப்பணி மற்றும் இலக்குகள்','జట్టుగా ఆడటం మరియు లక్ష్యాలు','ತಂಡದ ಕೆಲಸ ಮತ್ತು ಗುರಿಗಳು','ടീംവർക്കും ലക്ഷ്യങ്ങളും'],
    ['1 · Learning the basics','1 · बुनियादी बातें सीख रहा हूँ','1 · அடிப்படைகளைக் கற்கிறேன்','1 · ప్రాథమికాలు నేర్చుకుంటున్నాను','1 · ಮೂಲಭೂತ ಅಂಶಗಳನ್ನು ಕಲಿಯುತ್ತಿದ್ದೇನೆ','1 · അടിസ്ഥാനങ്ങൾ പഠിക്കുന്നു'],
    ['2 · Needs practice','2 · अभ्यास की ज़रूरत है','2 · பயிற்சி தேவை','2 · సాధన అవసరం','2 · ಅಭ್ಯಾಸ ಬೇಕು','2 · പരിശീലനം വേണം'],
    ['3 · Getting comfortable','3 · सीखने में सहज हो रहा हूँ','3 · பழகி வருகிறேன்','3 · అలవాటు అవుతోంది','3 · ಅಭ್ಯಾಸವಾಗುತ್ತಿದೆ','3 · പരിചയപ്പെട്ടു വരുന്നു'],
    ['4 · Usually confident','4 · अक्सर आत्मविश्वास रहता है','4 · பெரும்பாலும் நம்பிக்கை உள்ளது','4 · సాధారణంగా నమ్మకం ఉంది','4 · ಸಾಮಾನ್ಯವಾಗಿ ಆತ್ಮವಿಶ್ವಾಸವಿದೆ','4 · സാധാരണ ആത്മവിശ്വാസമുണ്ട്'],
    ['5 · Very confident','5 · बहुत आत्मविश्वास है','5 · மிகுந்த நம்பிக்கை உள்ளது','5 · చాలా నమ్మకం ఉంది','5 · ತುಂಬಾ ಆತ್ಮವಿಶ್ವಾಸವಿದೆ','5 · വളരെ ആത്മവിശ്വാസമുണ്ട്'],
    ['Build your personal practice plan','अपना अभ्यास कार्यक्रम बनाएँ','உங்கள் பயிற்சித் திட்டத்தை உருவாக்கவும்','మీ సాధన ప్రణాళికను రూపొందించండి','ನಿಮ್ಮ ಅಭ್ಯಾಸ ಯೋಜನೆ ರೂಪಿಸಿ','നിങ്ങളുടെ പരിശീലന പദ്ധതി തയ്യാറാക്കൂ'],
    ['Add recent match results (optional)','हाल के मैचों के नतीजे जोड़ें (वैकल्पिक)','சமீபத்திய போட்டி முடிவுகளைச் சேர்க்கவும் (விருப்பம்)','ఇటీవలి మ్యాచ్ ఫలితాలను జోడించండి (ఐచ్ఛికం)','ಇತ್ತೀಚಿನ ಪಂದ್ಯದ ಫಲಿತಾಂಶ ಸೇರಿಸಿ (ಐಚ್ಛಿಕ)','സമീപകാല മത്സരഫലങ്ങൾ ചേർക്കൂ (ഐച്ഛികം)'],
    ['Use your public player ID or display name. No passwords or account connection. Profiles are saved only in this browser when storage is available.','अपनी सार्वजनिक प्लेयर आईडी या नाम डालें. पासवर्ड या खाता जोड़ना ज़रूरी नहीं है. स्टोरेज उपलब्ध होने पर प्रोफ़ाइल केवल इसी ब्राउज़र में सेव होती है.','உங்கள் பொது வீரர் ID அல்லது பெயரைப் பயன்படுத்தவும். கடவுச்சொல் அல்லது கணக்கு இணைப்பு தேவையில்லை. சேமிப்பு வசதி இருந்தால் இந்த உலாவியில் மட்டுமே சுயவிவரம் சேமிக்கப்படும்.','మీ పబ్లిక్ ప్లేయర్ ID లేదా పేరు వాడండి. పాస్‌వర్డ్‌లు లేదా ఖాతా కనెక్షన్ అవసరం లేదు. నిల్వ అందుబాటులో ఉంటే ప్రొఫైల్ ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ అవుతుంది.','ನಿಮ್ಮ ಸಾರ್ವಜನಿಕ ಆಟಗಾರರ ID ಅಥವಾ ಹೆಸರು ಬಳಸಿ. ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಖಾತೆ ಸಂಪರ್ಕ ಬೇಕಿಲ್ಲ. ಸಂಗ್ರಹಣೆ ಲಭ್ಯವಿದ್ದರೆ ಪ್ರೊಫೈಲ್ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ.','പൊതുവായ പ്ലെയർ ID അല്ലെങ്കിൽ പേര് ഉപയോഗിക്കൂ. പാസ്‌വേഡോ അക്കൗണ്ട് ബന്ധിപ്പിക്കലോ വേണ്ട. സംഭരണസൗകര്യമുണ്ടെങ്കിൽ പ്രൊഫൈൽ ഈ ബ്രൗസറിൽ മാത്രം സേവ് ചെയ്യും.'],
    ['Quick start','त्वरित शुरुआत','விரைவான தொடக்கம்','త్వరిత ప్రారంభం','ತ್ವರಿತ ಆರಂಭ','വേഗത്തിൽ തുടങ്ങാം'],
    ['{n} games found','{n} गेम मिले','{n} விளையாட்டுகள் கிடைத்தன','{n} గేమ్‌లు దొరికాయి','{n} ಆಟಗಳು ಕಂಡುಬಂದಿವೆ','{n} ഗെയിമുകൾ കണ്ടെത്തി'],
    ['{n} games · Beginner guides','{n} गेम · शुरुआती गाइड','{n} விளையாட்டுகள் · தொடக்க வழிகாட்டிகள்','{n} గేమ్‌లు · ప్రారంభ మార్గదర్శకాలు','{n} ಆಟಗಳು · ಆರಂಭಿಕರ ಮಾರ್ಗದರ್ಶಿಗಳು','{n} ഗെയിമുകൾ · തുടക്കക്കാർക്കുള്ള ഗൈഡുകൾ'],
    ['{n} of {total} completed','{total} में से {n} पूरे','{total} இல் {n} முடிந்தன','{total} లో {n} పూర్తయ్యాయి','{total} ರಲ್ಲಿ {n} ಪೂರ್ಣಗೊಂಡಿವೆ','{total} ൽ {n} പൂർത്തിയായി'],
    ['TIER {n} OF {total}','{total} में स्तर {n}','{total} இல் நிலை {n}','{total} లో స్థాయి {n}','{total} ರಲ್ಲಿ ಹಂತ {n}','{total} ൽ നില {n}'],
    ['{n} minutes','{n} मिनट','{n} நிமிடங்கள்','{n} నిమిషాలు','{n} ನಿಮಿಷಗಳು','{n} മിനിറ്റ്'],
    ['Home','होम','முகப்பு','హోమ్','ಮುಖಪುಟ','ഹോം'],
    ['Game library','गेम लाइब्रेरी','விளையாட்டு நூலகம்','గేమ్ లైబ్రరీ','ಆಟಗಳ ಸಂಗ್ರಹ','ഗെയിം ലൈബ്രറി'],
    ['Updates & events','अपडेट और इवेंट','புதுப்பிப்புகள் & நிகழ்வுகள்','అప్‌డేట్‌లు & ఈవెంట్‌లు','ನವೀಕರಣಗಳು ಮತ್ತು ಈವೆಂಟ್‌ಗಳು','അപ്‌ഡേറ്റുകളും ഇവന്റുകളും'],
    ['Your journey','आपका सफ़र','உங்கள் பயணம்','మీ ప్రయాణం','ನಿಮ್ಮ ಪಯಣ','നിങ്ങളുടെ യാത്ര'],
    ['Start learning','सीखना शुरू करें','கற்கத் தொடங்குங்கள்','నేర్చుకోవడం ప్రారంభించండి','ಕಲಿಯಲು ಪ್ರಾರಂಭಿಸಿ','പഠിച്ചു തുടങ്ങാം'],
    ['Color','रंग','நிறம்','రంగు','ಬಣ್ಣ','നിറം'],
    ['Language','भाषा','மொழி','భాష','ಭಾಷೆ','ഭാഷ'],
    ['Choose your language','अपनी भाषा चुनें','உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்','మీ భాషను ఎంచుకోండి','ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆರಿಸಿ','നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക'],
    ['Skip to content','मुख्य सामग्री पर जाएँ','உள்ளடக்கத்திற்குச் செல்லவும்','విషయానికి వెళ్లండి','ವಿಷಯಕ್ಕೆ ತೆರಳಿ','ഉള്ളടക്കത്തിലേക്ക് പോകുക'],
    ['WELCOME TO NEXUS','NEXUS में आपका स्वागत है','NEXUS உங்களை வரவேற்கிறது','NEXUS కు స్వాగతం','NEXUS ಗೆ ಸ್ವಾಗತ','NEXUS ലേക്ക് സ്വാഗതം'],
    ['START HERE.','यहाँ से शुरू करें.','இங்கே தொடங்குங்கள்.','ఇక్కడ ప్రారంభించండి.','ಇಲ್ಲಿ ಪ್ರಾರಂಭಿಸಿ.','ഇവിടെ തുടങ്ങാം.'],
    ['PLAY BETTER.','बेहतर खेलें.','சிறப்பாக விளையாடுங்கள்.','మెరుగ్గా ఆడండి.','ಉತ್ತಮವಾಗಿ ಆಡಿ.','മികച്ച രീതിയിൽ കളിക്കാം.'],
    ['YOUR FIRST STEP INTO GAMING','गेमिंग में आपका पहला कदम','விளையாட்டு உலகில் உங்கள் முதல் படி','గేమింగ్‌లో మీ మొదటి అడుగు','ಗೇಮಿಂಗ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಮೊದಲ ಹೆಜ್ಜೆ','ഗെയിമിംഗിലേക്കുള്ള ആദ്യ ചുവട്'],
    ['New to gaming? You belong here.','गेमिंग में नए हैं? यह जगह आपके लिए है.','விளையாட்டிற்குப் புதியவரா? இது உங்களுக்கான இடம்.','గేమింగ్‌కు కొత్తా? ఇది మీకోసమే.','ಗೇಮಿಂಗ್‌ಗೆ ಹೊಸಬರೇ? ಇದು ನಿಮಗಾಗಿ.','ഗെയിമിംഗിൽ പുതിയ ആളാണോ? ഇത് നിങ്ങൾക്കുള്ള ഇടമാണ്.'],
    ['Learn the games. Build your skills. Find your path.','गेम समझें. कौशल बढ़ाएँ. अपना रास्ता चुनें.','விளையாட்டைக் கற்றிடுங்கள். திறனை வளர்த்திடுங்கள். பாதையைத் தேர்ந்தெடுங்கள்.','గేమ్‌లను నేర్చుకోండి. నైపుణ్యాలను పెంచుకోండి. మీ దారిని కనుగొనండి.','ಆಟಗಳನ್ನು ಕಲಿಯಿರಿ. ಕೌಶಲ್ಯ ಬೆಳೆಸಿರಿ. ನಿಮ್ಮ ದಾರಿ ಕಂಡುಕೊಳ್ಳಿ.','ഗെയിമുകൾ പഠിക്കൂ. കഴിവുകൾ വളർത്തൂ. നിങ്ങളുടെ വഴി കണ്ടെത്തൂ.'],
    ['Find your first game','अपना पहला गेम चुनें','முதல் விளையாட்டைத் தேர்ந்தெடுக்கவும்','మీ మొదటి గేమ్‌ను ఎంచుకోండి','ನಿಮ್ಮ ಮೊದಲ ಆಟವನ್ನು ಆರಿಸಿ','ആദ്യ ഗെയിം തിരഞ്ഞെടുക്കൂ'],
    ['SCROLL TO DISCOVER','और जानने के लिए स्क्रॉल करें','மேலும் அறிய உருட்டவும்','మరింత తెలుసుకోవడానికి స్క్రోల్ చేయండి','ಇನ್ನಷ್ಟು ತಿಳಿಯಲು ಸ್ಕ್ರೋಲ್ ಮಾಡಿ','കൂടുതൽ അറിയാൻ സ്ക്രോൾ ചെയ്യൂ'],
    ['LEARN. PRACTISE. LEVEL UP.','सीखें. अभ्यास करें. आगे बढ़ें.','கற்கவும். பயிற்சி செய்யவும். முன்னேறவும்.','నేర్చుకోండి. సాధన చేయండి. ఎదగండి.','ಕಲಿಯಿರಿ. ಅಭ್ಯಾಸ ಮಾಡಿ. ಮುಂದೆ ಸಾಗಿ.','പഠിക്കൂ. പരിശീലിക്കൂ. മുന്നേറൂ.'],
    ['Mobile games','मोबाइल गेम','மொபைல் விளையாட்டுகள்','మొబైల్ గేమ్‌లు','ಮೊಬೈಲ್ ಆಟಗಳು','മൊബൈൽ ഗെയിമുകൾ'],
    ['PC games','पीसी गेम','கணினி விளையாட்டுகள்','పీసీ గేమ్‌లు','ಪಿಸಿ ಆಟಗಳು','പിസി ഗെയിമുകൾ'],
    ['All games','सभी गेम','அனைத்து விளையாட்டுகள்','అన్ని గేమ్‌లు','ಎಲ್ಲಾ ಆಟಗಳು','എല്ലാ ഗെയിമുകളും'],
    ['MOBILE','मोबाइल','மொபைல்','మొబైల్','ಮೊಬೈಲ್','മൊബൈൽ'],
    ['Choose your game','अपना गेम चुनें','விளையாட்டைத் தேர்ந்தெடுக்கவும்','మీ గేమ్‌ను ఎంచుకోండి','ನಿಮ್ಮ ಆಟವನ್ನು ಆರಿಸಿ','ഗെയിം തിരഞ്ഞെടുക്കൂ'],
    ['YOUR PLAYER HANDBOOK','आपकी गेमिंग मार्गदर्शिका','உங்கள் விளையாட்டு வழிகாட்டி','మీ గేమింగ్ మార్గదర్శి','ನಿಮ್ಮ ಆಟದ ಕೈಪಿಡಿ','നിങ്ങളുടെ ഗെയിമിംഗ് കൈപ്പുസ്തകം'],
    ['Find your starting point','शुरुआत का रास्ता चुनें','உங்கள் தொடக்கத்தைத் தேர்ந்தெடுக்கவும்','మీ ప్రారంభాన్ని ఎంచుకోండి','ನಿಮ್ಮ ಆರಂಭವನ್ನು ಕಂಡುಕೊಳ್ಳಿ','തുടക്കം കണ്ടെത്തൂ'],
    ['Find your starting point.','शुरुआत का रास्ता चुनें.','உங்கள் தொடக்கத்தைத் தேர்ந்தெடுக்கவும்.','మీ ప్రారంభాన్ని ఎంచుకోండి.','ನಿಮ್ಮ ಆರಂಭವನ್ನು ಕಂಡುಕೊಳ್ಳಿ.','തുടക്കം കണ്ടെത്തൂ.'],
    ['Six games. Two platforms. Zero guesswork.','छह गेम. दो प्लेटफ़ॉर्म. आसान शुरुआत.','ஆறு விளையாட்டுகள். இரண்டு தளங்கள். தெளிவான தொடக்கம்.','ఆరు గేమ్‌లు. రెండు ప్లాట్‌ఫారమ్‌లు. సులభమైన ప్రారంభం.','ಆರು ಆಟಗಳು. ಎರಡು ವೇದಿಕೆಗಳು. ಸ್ಪಷ್ಟ ಆರಂಭ.','ആറ് ഗെയിമുകൾ. രണ്ട് പ്ലാറ്റ്‌ഫോമുകൾ. വ്യക്തമായ തുടക്കം.'],
    ['Pick a game and learn it from the ground up.','एक गेम चुनें और बुनियाद से सीखें.','ஒரு விளையாட்டைத் தேர்ந்து அடிப்படையிலிருந்து கற்கவும்.','ఒక గేమ్‌ను ఎంచుకుని ప్రాథమికాల నుంచి నేర్చుకోండి.','ಒಂದು ಆಟ ಆರಿಸಿ ಮೂಲದಿಂದ ಕಲಿಯಿರಿ.','ഒരു ഗെയിം തിരഞ്ഞെടുത്ത് അടിസ്ഥാനങ്ങൾ മുതൽ പഠിക്കൂ.'],
    ['Beginner guide','शुरुआती गाइड','தொடக்க வழிகாட்டி','ప్రారంభ మార్గదర్శి','ಆರಂಭಿಕರ ಮಾರ್ಗದರ್ಶಿ','തുടക്കക്കാർക്കുള്ള ഗൈഡ്'],
    ['Beginner guides','शुरुआती गाइड','தொடக்க வழிகாட்டிகள்','ప్రారంభ మార్గదర్శకాలు','ಆರಂಭಿಕರ ಮಾರ್ಗದರ್ಶಿಗಳು','തുടക്കക്കാർക്കുള്ള ഗൈഡുകൾ'],
    ['Search games','गेम खोजें','விளையாட்டுகளைத் தேடவும்','గేమ్‌లను వెతకండి','ಆಟಗಳನ್ನು ಹುಡುಕಿ','ഗെയിമുകൾ തിരയൂ'],
    ['Find a game…','गेम खोजें…','விளையாட்டைத் தேடவும்…','గేమ్‌ను వెతకండి…','ಆಟ ಹುಡುಕಿ…','ഗെയിം തിരയൂ…'],
    ['No games found.','कोई गेम नहीं मिला.','விளையாட்டுகள் கிடைக்கவில்லை.','గేమ్‌లు కనుగొనబడలేదు.','ಯಾವುದೇ ಆಟ ಸಿಗಲಿಲ್ಲ.','ഗെയിമുകൾ കണ്ടെത്തിയില്ല.'],
    ['Show all games','सभी गेम दिखाएँ','அனைத்து விளையாட்டுகளையும் காட்டு','అన్ని గేమ్‌లను చూపించు','ಎಲ್ಲಾ ಆಟಗಳನ್ನು ತೋರಿಸಿ','എല്ലാ ഗെയിമുകളും കാണിക്കൂ'],
    ['How it works','गेम कैसे चलता है','எப்படி விளையாடுவது','ఎలా ఆడాలి','ಹೇಗೆ ಆಡಬೇಕು','എങ്ങനെ കളിക്കാം'],
    ['In-game ranks','गेम की रैंक','விளையாட்டுத் தரவரிசைகள்','గేమ్ ర్యాంకులు','ಆಟದ ಶ್ರೇಣಿಗಳು','ഗെയിം റാങ്കുകൾ'],
    ['My training','मेरा अभ्यास','எனது பயிற்சி','నా సాధన','ನನ್ನ ತರಬೇತಿ','എന്റെ പരിശീലനം'],
    ['Your objective','आपका लक्ष्य','உங்கள் இலக்கு','మీ లక్ష్యం','ನಿಮ್ಮ ಗುರಿ','നിങ്ങളുടെ ലക്ഷ്യം'],
    ['Where to start','कहाँ से शुरू करें','எங்கே தொடங்குவது','ఎక్కడ ప్రారంభించాలి','ಎಲ್ಲಿ ಪ್ರಾರಂಭಿಸಬೇಕು','എവിടെ തുടങ്ങാം'],
    ['Get comfortable with the controls','कंट्रोल समझें और अभ्यास करें','கட்டுப்பாடுகளைப் பழகுங்கள்','నియంత్రణలను అలవాటు చేసుకోండి','ನಿಯಂತ್ರಣಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ','നിയന്ത്രണങ്ങൾ പരിചയപ്പെടൂ'],
    ['Your first-session goal','पहले अभ्यास का लक्ष्य','முதல் பயிற்சியின் இலக்கு','మొదటి సాధన లక్ష్యం','ಮೊದಲ ಅಭ್ಯಾಸದ ಗುರಿ','ആദ്യ പരിശീലന ലക്ഷ്യം'],
    ['Your starter checklist','शुरुआती चेकलिस्ट','தொடக்கச் சரிபார்ப்புப் பட்டியல்','ప్రారంభ తనిఖీ జాబితా','ಆರಂಭಿಕ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ','തുടക്കത്തിലെ ചെക്ക്‌ലിസ്റ്റ്'],
    ['Common beginner mistakes','शुरुआती खिलाड़ियों की आम गलतियाँ','தொடக்கத்தில் ஏற்படும் பொதுவான தவறுகள்','ప్రారంభంలో జరిగే సాధారణ తప్పులు','ಆರಂಭಿಕರ ಸಾಮಾನ್ಯ ತಪ್ಪುಗಳು','തുടക്കക്കാരുടെ സാധാരണ തെറ്റുകൾ'],
    ['A small practice plan','एक छोटा अभ्यास कार्यक्रम','சிறிய பயிற்சித் திட்டம்','చిన్న సాధన ప్రణాళిక','ಸಣ್ಣ ಅಭ್ಯಾಸ ಯೋಜನೆ','ഒരു ചെറിയ പരിശീലന പദ്ധതി'],
    ['Official game site','गेम की आधिकारिक वेबसाइट','அதிகாரப்பூர்வ விளையாட்டுத் தளம்','అధికారిక గేమ్ వెబ్‌సైట్','ಆಟದ ಅಧಿಕೃತ ಜಾಲತಾಣ','ഗെയിമിന്റെ ഔദ്യോഗിക വെബ്‌സൈറ്റ്'],
    ['Get on Google Play','Google Play पर पाएँ','Google Play இல் பெறவும்','Google Play లో పొందండి','Google Play ನಲ್ಲಿ ಪಡೆಯಿರಿ','Google Play ൽ നേടൂ'],
    ['Download for PC','पीसी के लिए डाउनलोड करें','கணினிக்குப் பதிவிறக்கவும்','పీసీ కోసం డౌన్‌లోడ్ చేయండి','ಪಿಸಿಗಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ','പിസിക്കായി ഡൗൺലോഡ് ചെയ്യൂ'],
    ['Get Warzone for PC','पीसी के लिए Warzone पाएँ','கணினிக்கான Warzone பெறவும்','పీసీ కోసం Warzone పొందండి','ಪಿಸಿಗಾಗಿ Warzone ಪಡೆಯಿರಿ','പിസിക്കായി Warzone നേടൂ'],
    ['Get on Steam','Steam पर पाएँ','Steam இல் பெறவும்','Steam లో పొందండి','Steam ನಲ್ಲಿ ಪಡೆಯಿರಿ','Steam ൽ നേടൂ'],
    ['Game','गेम','விளையாட்டு','గేమ్','ಆಟ','ഗെയിം'],
    ['Upcoming','आगामी','வரவிருப்பவை','రాబోయేవి','ಮುಂಬರುವವು','വരാനിരിക്കുന്നവ'],
    ['Started & announced','शुरू हुए और घोषित','தொடங்கியவை & அறிவிப்புகள்','ప్రారంభమైనవి & ప్రకటించినవి','ಆರಂಭವಾದವು ಮತ್ತು ಪ್ರಕಟಿತವು','തുടങ്ങിയവയും പ്രഖ്യാപിച്ചവയും'],
    ['All announcements','सभी घोषणाएँ','அனைத்து அறிவிப்புகள்','అన్ని ప్రకటనలు','ಎಲ್ಲಾ ಪ್ರಕಟಣೆಗಳು','എല്ലാ പ്രഖ്യാപനങ്ങളും'],
    ['COMING UP','आगामी','விரைவில்','త్వరలో','ಶೀಘ್ರದಲ್ಲೇ','ഉടൻ വരുന്നു'],
    ['STARTS','शुरू','தொடக்கம்','ప్రారంభం','ಆರಂಭ','തുടക്കം'],
    ['ENDS','समाप्त','முடிவு','ముగింపు','ಅಂತ್ಯ','അവസാനം'],
    ['Not announced','घोषित नहीं','அறிவிக்கப்படவில்லை','ప్రకటించలేదు','ಪ್ರಕಟಿಸಿಲ್ಲ','പ്രഖ്യാപിച്ചിട്ടില്ല'],
    ['Date not announced','तारीख घोषित नहीं','தேதி அறிவிக்கப்படவில்லை','తేదీ ప్రకటించలేదు','ದಿನಾಂಕ ಪ್ರಕಟಿಸಿಲ್ಲ','തീയതി പ്രഖ്യാപിച്ചിട്ടില്ല'],
    ['Dates unconfirmed','तारीखों की पुष्टि नहीं','தேதிகள் உறுதியாகவில்லை','తేదీలు నిర్ధారించలేదు','ದಿನಾಂಕಗಳು ಖಚಿತವಾಗಿಲ್ಲ','തീയതികൾ ഉറപ്പായിട്ടില്ല'],
    ['Awaiting official dates','आधिकारिक तारीखों का इंतज़ार','அதிகாரப்பூர்வ தேதிகளுக்காகக் காத்திருக்கிறது','అధికారిక తేదీల కోసం వేచి ఉంది','ಅಧಿಕೃತ ದಿನಾಂಕಗಳ ನಿರೀಕ್ಷೆ','ഔദ്യോഗിക തീയതികൾക്കായി കാത്തിരിക്കുന്നു'],
    ['Explore updates & events','अपडेट और इवेंट देखें','புதுப்பிப்புகள் மற்றும் நிகழ்வுகளைப் பார்க்கவும்','అప్‌డేట్‌లు మరియు ఈవెంట్‌లను చూడండి','ನವೀಕರಣಗಳು ಮತ್ತು ಈವೆಂಟ್‌ಗಳನ್ನು ನೋಡಿ','അപ്‌ഡേറ്റുകളും ഇവന്റുകളും കാണൂ'],
    ['Explore a game','गेम चुनें','விளையாட்டைத் தேர்ந்தெடுக்கவும்','గేమ్‌ను ఎంచుకోండి','ಆಟವನ್ನು ಆರಿಸಿ','ഗെയിം തിരഞ്ഞെടുക്കൂ'],
    ['Learn the foundations','बुनियादी बातें सीखें','அடிப்படைகளைக் கற்கவும்','ప్రాథమికాలను నేర్చుకోండి','ಮೂಲಭೂತ ಅಂಶಗಳನ್ನು ಕಲಿಯಿರಿ','അടിസ്ഥാനങ്ങൾ പഠിക്കൂ'],
    ['Practise with purpose','लक्ष्य के साथ अभ्यास करें','இலக்குடன் பயிற்சி செய்யவும்','లక్ష్యంతో సాధన చేయండి','ಗುರಿಯೊಂದಿಗೆ ಅಭ್ಯಾಸ ಮಾಡಿ','ലക്ഷ്യത്തോടെ പരിശീലിക്കൂ'],
    ['Find your people','अपनी टीम ढूँढें','உங்கள் அணியைக் கண்டறியவும்','మీ జట్టును కనుగొనండి','ನಿಮ್ಮ ತಂಡವನ್ನು ಹುಡುಕಿ','നിങ്ങളുടെ ടീമിനെ കണ്ടെത്തൂ'],
    ['Explore a career','करियर के रास्ते देखें','வாழ்க்கைப்பணி வாய்ப்புகளை அறியவும்','కెరీర్ అవకాశాలను తెలుసుకోండి','ವೃತ್ತಿ ಅವಕಾಶಗಳನ್ನು ತಿಳಿಯಿರಿ','കരിയർ സാധ്യതകൾ അറിയൂ'],
    ['Watch. Practise. Repeat.','देखें. अभ्यास करें. दोहराएँ.','பார்க்கவும். பயிற்சி செய்யவும். மீண்டும் செய்யவும்.','చూడండి. సాధన చేయండి. మళ్లీ చేయండి.','ನೋಡಿ. ಅಭ್ಯಾಸ ಮಾಡಿ. ಪುನರಾವರ್ತಿಸಿ.','കാണൂ. പരിശീലിക്കൂ. ആവർത്തിക്കൂ.'],
    ['Watch on YouTube','YouTube पर देखें','YouTube இல் பார்க்கவும்','YouTube లో చూడండి','YouTube ನಲ್ಲಿ ವೀಕ್ಷಿಸಿ','YouTube ൽ കാണൂ'],
    ['Build a practice plan','अभ्यास कार्यक्रम बनाएँ','பயிற்சித் திட்டம் உருவாக்கவும்','సాధన ప్రణాళికను రూపొందించండి','ಅಭ್ಯಾಸ ಯೋಜನೆ ರೂಪಿಸಿ','പരിശീലന പദ്ധതി തയ്യാറാക്കൂ'],
    ['Player ID or in-game name','प्लेयर आईडी या गेम का नाम','வீரர் ID அல்லது விளையாட்டுப் பெயர்','ప్లేయర్ ID లేదా గేమ్‌లో పేరు','ಆಟಗಾರರ ID ಅಥವಾ ಆಟದಲ್ಲಿನ ಹೆಸರು','പ്ലെയർ ID അല്ലെങ്കിൽ ഗെയിമിലെ പേര്'],
    ['Current rank','वर्तमान रैंक','தற்போதைய தரவரிசை','ప్రస్తుత ర్యాంక్','ಪ್ರಸ್ತುತ ಶ್ರೇಣಿ','നിലവിലെ റാങ്ക്'],
    ['How confident do you feel?','आप कितना आत्मविश्वास महसूस करते हैं?','உங்கள் நம்பிக்கை அளவு என்ன?','మీకు ఎంత నమ్మకం ఉంది?','ನಿಮಗೆ ಎಷ್ಟು ಆತ್ಮವಿಶ್ವಾಸವಿದೆ?','നിങ്ങൾക്ക് എത്ര ആത്മവിശ്വാസമുണ്ട്?'],
    ['Your main focus','आपका मुख्य लक्ष्य','உங்கள் முக்கிய இலக்கு','మీ ప్రధాన లక్ష్యం','ನಿಮ್ಮ ಮುಖ್ಯ ಗುರಿ','നിങ്ങളുടെ പ്രധാന ലക്ഷ്യം'],
    ['Practice time','अभ्यास का समय','பயிற்சி நேரம்','సాధన సమయం','ಅಭ್ಯಾಸ ಸಮಯ','പരിശീലന സമയം'],
    ['Help me choose','चुनने में मदद करें','தேர்ந்தெடுக்க உதவவும்','ఎంచుకోవడంలో సహాయం చేయండి','ಆರಿಸಲು ಸಹಾಯ ಮಾಡಿ','തിരഞ്ഞെടുക്കാൻ സഹായിക്കൂ'],
    ['Create my practice plan','मेरा अभ्यास कार्यक्रम बनाएँ','எனது பயிற்சித் திட்டத்தை உருவாக்கவும்','నా సాధన ప్రణాళికను రూపొందించండి','ನನ್ನ ಅಭ್ಯಾಸ ಯೋಜನೆಯನ್ನು ರೂಪಿಸಿ','എന്റെ പരിശീലന പദ്ധതി തയ്യാറാക്കൂ'],
    ['Clear this game’s profile','इस गेम की प्रोफ़ाइल मिटाएँ','இந்த விளையாட்டின் சுயவிவரத்தை நீக்கவும்','ఈ గేమ్ ప్రొఫైల్‌ను తొలగించండి','ಈ ಆಟದ ಪ್ರೊಫೈಲ್ ಅಳಿಸಿ','ഈ ഗെയിമിന്റെ പ്രൊഫൈൽ മായ്ക്കൂ'],
    ['What to notice','किस पर ध्यान दें','எதைக் கவனிக்க வேண்டும்','ఏమి గమనించాలి','ಏನನ್ನು ಗಮನಿಸಬೇಕು','എന്താണ് ശ്രദ്ധിക്കേണ്ടത്'],
    ['Aim & mechanics','निशाना और कंट्रोल','குறி மற்றும் கட்டுப்பாடு','గురి మరియు నియంత్రణలు','ಗುರಿ ಮತ್ತು ನಿಯಂತ್ರಣ','ലക്ഷ്യവും നിയന്ത്രണവും'],
    ['Positioning & decisions','स्थिति और निर्णय','நிலை மற்றும் முடிவுகள்','స్థానం మరియు నిర్ణయాలు','ಸ್ಥಾನ ಮತ್ತು ನಿರ್ಧಾರಗಳು','സ്ഥാനവും തീരുമാനങ്ങളും'],
    ['Teamwork & communication','टीमवर्क और संवाद','குழுப்பணி மற்றும் தொடர்பு','జట్టుగా ఆడటం మరియు సంభాషణ','ತಂಡದ ಕೆಲಸ ಮತ್ತು ಸಂವಹನ','ടീംവർക്കും ആശയവിനിമയവും'],
    ['Consistency & review','नियमित अभ्यास और समीक्षा','தொடர்ச்சியான பயிற்சி மற்றும் மதிப்பாய்வு','నిరంతర సాధన మరియు సమీక్ష','ನಿರಂತರತೆ ಮತ್ತು ವಿಮರ್ಶೆ','സ്ഥിരതയും അവലോകനവും'],
    ['Recent matches','हाल के मैच','சமீபத்திய போட்டிகள்','ఇటీవలి మ్యాచ్‌లు','ಇತ್ತೀಚಿನ ಪಂದ್ಯಗಳು','സമീപകാല മത്സരങ്ങൾ'],
    ['Wins in those matches','उन मैचों में जीत','அந்தப் போட்டிகளில் வெற்றிகள்','ఆ మ్యాచ్‌లలో విజయాలు','ಆ ಪಂದ್ಯಗಳಲ್ಲಿನ ಗೆಲುವುಗಳು','ആ മത്സരങ്ങളിലെ വിജയങ്ങൾ'],
    ['Colors follow your scroll','स्क्रॉल के साथ रंग बदलें','உருட்டும்போது நிறங்கள் மாறும்','స్క్రోల్‌తో రంగులు మారుతాయి','ಸ್ಕ್ರೋಲ್ ಜೊತೆ ಬಣ್ಣಗಳು ಬದಲಾಗುತ್ತವೆ','സ്ക്രോളിനൊപ്പം നിറങ്ങൾ മാറും'],
    ['Turn off to keep one color.','एक रंग रखने के लिए बंद करें.','ஒரே நிறத்திற்கு இதை அணைக்கவும்.','ఒకే రంగు కోసం ఆఫ్ చేయండి.','ಒಂದೇ ಬಣ್ಣಕ್ಕಾಗಿ ಆಫ್ ಮಾಡಿ.','ഒരേ നിറം നിലനിർത്താൻ ഓഫ് ചെയ്യൂ.'],
    ['Change theme colors while scrolling','स्क्रॉल करते समय थीम के रंग बदलें','உருட்டும்போது தீம் நிறங்களை மாற்றவும்','స్క్రోల్ చేసేటప్పుడు థీమ్ రంగులను మార్చు','ಸ್ಕ್ರೋಲ್ ಮಾಡುವಾಗ ಥೀಮ್ ಬಣ್ಣ ಬದಲಿಸಿ','സ്ക്രോൾ ചെയ്യുമ്പോൾ തീം നിറങ്ങൾ മാറ്റൂ'],
    ['Auto rotate','अपने आप घुमाएँ','தானாகச் சுழற்று','స్వయంగా తిప్పు','ಸ್ವಯಂ ತಿರುಗಿಸಿ','സ്വയം തിരിക്കൂ'],
    ['Pause rotation','घूमना रोकें','சுழற்சியை நிறுத்து','తిప్పడం ఆపు','ತಿರುಗುವಿಕೆ ನಿಲ್ಲಿಸಿ','തിരിയുന്നത് നിർത്തൂ'],
    ['Reset view','व्यू रीसेट करें','காட்சியை மீட்டமை','వ్యూను రీసెట్ చేయండి','ನೋಟ ಮರುಹೊಂದಿಸಿ','കാഴ്ച പുനഃക്രമീകരിക്കൂ'],
    ['360° spin','360° घुमाएँ','360° சுழற்று','360° తిప్పు','360° ತಿರುಗಿಸಿ','360° തിരിക്കൂ'],
    ['YOUR 360° CONTROLLER','आपका 360° कंट्रोलर','உங்கள் 360° கட்டுப்படுத்தி','మీ 360° కంట్రోలర్','ನಿಮ್ಮ 360° ಕಂಟ್ರೋಲರ್','നിങ്ങളുടെ 360° കൺട്രോളർ'],
    ['Drag to rotate. Tap the glowing buttons.','घुमाने के लिए खींचें. चमकते बटन दबाएँ.','சுழற்ற இழுக்கவும். ஒளிரும் பொத்தான்களைத் தொடவும்.','తిప్పడానికి లాగండి. మెరిసే బటన్‌లను నొక్కండి.','ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ. ಹೊಳೆಯುವ ಗುಂಡಿಗಳನ್ನು ಒತ್ತಿ.','തിരിക്കാൻ വലിക്കൂ. തിളങ്ങുന്ന ബട്ടണുകൾ അമർത്തൂ.'],
    ['Back to the top','ऊपर जाएँ','மேலே செல்லவும்','పైకి వెళ్లండి','ಮೇಲಕ್ಕೆ ತೆರಳಿ','മുകളിലേക്ക് പോകൂ'],
    ['Motion: on','एनिमेशन: चालू','அசைவு: இயக்கு','కదలిక: ఆన్','ಚಲನೆ: ಆನ್','ചലനം: ഓൺ'],
    ['Motion: off','एनिमेशन: बंद','அசைவு: நிறுத்து','కదలిక: ఆఫ్','ಚಲನೆ: ಆಫ್','ചലനം: ഓഫ്'],
    ['Replay animation','एनिमेशन फिर चलाएँ','அசைவை மீண்டும் இயக்கு','యానిమేషన్ మళ్లీ చూపించు','ಅನಿಮೇಷನ್ ಮತ್ತೆ ಚಲಾಯಿಸಿ','ആനിമേഷൻ വീണ്ടും കാണൂ'],
    ['Language saved on this device.','इस डिवाइस पर भाषा सेव की गई.','இந்தச் சாதனத்தில் மொழி சேமிக்கப்பட்டது.','ఈ పరికరంలో భాష సేవ్ అయింది.','ಈ ಸಾಧನದಲ್ಲಿ ಭಾಷೆ ಉಳಿಸಲಾಗಿದೆ.','ഈ ഉപകരണത്തിൽ ഭാഷ സേവ് ചെയ്തു.'],
    ['Interface translated. Detailed guides and publisher announcements may remain in English.','इंटरफ़ेस अनूदित है. विस्तृत गाइड और प्रकाशक घोषणाएँ अंग्रेज़ी में रह सकती हैं.','இடைமுகம் மொழிபெயர்க்கப்பட்டுள்ளது. விரிவான வழிகாட்டிகளும் வெளியீட்டாளர் அறிவிப்புகளும் ஆங்கிலத்தில் இருக்கலாம்.','ఇంటర్‌ఫేస్ అనువదించబడింది. వివరణాత్మక గైడ్‌లు మరియు ప్రచురణకర్త ప్రకటనలు ఆంగ్లంలో ఉండవచ్చు.','ಇಂಟರ್‌ಫೇಸ್ ಅನುವಾದಿಸಲಾಗಿದೆ. ವಿವರವಾದ ಮಾರ್ಗದರ್ಶಿಗಳು ಮತ್ತು ಪ್ರಕಾಶಕರ ಪ್ರಕಟಣೆಗಳು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಇರಬಹುದು.','ഇന്റർഫേസ് പരിഭാഷപ്പെടുത്തിയിട്ടുണ്ട്. വിശദമായ ഗൈഡുകളും പ്രസാധകരുടെ അറിയിപ്പുകളും ഇംഗ്ലീഷിൽ തുടരാം.']
  ]
};

;
/* i18n.js */
(() => {
  'use strict';
  const data=window.NEXUS_LOCALES;if(!data)return;
  const codes=data.languages.map(([code])=>code),sources=new WeakMap(),attributeSources=new WeakMap();
  let language='en';try{const saved=localStorage.getItem('nexus-language');if(codes.includes(saved))language=saved}catch{}
  const dictionaries=Object.fromEntries(codes.map((code,index)=>[code,new Map(data.rows.map(row=>[row[0].toLowerCase(),row[index]]))]));
  let translationsReady=data.rows.length>0,translationLoad=null,applyRequest=0;
  function loadTranslations(){if(translationsReady)return Promise.resolve();if(!translationLoad)translationLoad=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=data.fullUrl||'/locales.js';script.onload=()=>{Object.assign(data,window.NEXUS_LOCALES);codes.forEach((code,index)=>dictionaries[code]=new Map(data.rows.map(row=>[row[0].toLowerCase(),row[index]])));translationsReady=true;resolve()};script.onerror=()=>{script.remove();translationLoad=null;reject(Error('Unable to load languages. Please try again.'))};document.head.append(script)});return translationLoad}
  const patterns=[[/^(\d+) games found$/,'{n} games found'],[/^(\d+) games? · Beginner guides$/,'{n} games · Beginner guides'],[/^(\d+) of (\d+) completed$/,'{n} of {total} completed'],[/^TIER (\d+) OF (\d+)$/,'TIER {n} OF {total}'],[/^(\d+) minutes$/,'{n} minutes']];
  function t(source){if(language==='en')return source;const normalized=source.replace(/\s+/g,' ').trim(),direct=dictionaries[language].get(normalized.toLowerCase());if(direct)return direct;for(const [pattern,key] of patterns){const match=normalized.match(pattern);if(match)return dictionaries[language].get(key.toLowerCase()).replace('{n}',match[1]).replace('{total}',match[2]||'')}
    const game=window.NEXUS_GAMES?.find(game=>game.description===normalized);if(game)return data.quickStart[game.id]?.[codes.indexOf(language)]||source;
    return source;
  }
  const ignored='script,style,noscript,svg,textarea,[data-no-translate],.language-switcher';
  function translateText(node){if(!node.parentElement||node.parentElement.closest(ignored)||!node.nodeValue.trim())return;let record=sources.get(node);if(!record||node.nodeValue!==record.last)record={source:node.nodeValue,last:node.nodeValue};const leading=record.source.match(/^\s*/)[0],trailing=record.source.match(/\s*$/)[0];const next=leading+t(record.source.trim())+trailing;if(node.nodeValue!==next)node.nodeValue=next;record.last=next;sources.set(node,record)}
  function translateAttributes(element){if(element.closest(ignored))return;let records=attributeSources.get(element);if(!records){records={};attributeSources.set(element,records)}for(const attr of ['placeholder','aria-label','title']){if(!element.hasAttribute(attr))continue;const value=element.getAttribute(attr);let record=records[attr];if(!record||value!==record.last)record={source:value,last:value};const next=t(record.source);if(value!==next)element.setAttribute(attr,next);record.last=next;records[attr]=record}}
  function translate(root){if(root.nodeType===3){translateText(root);return}if(root.nodeType!==1||root.closest(ignored))return;translateAttributes(root);const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(walker.nextNode())translateText(walker.currentNode);root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(translateAttributes)}
  const header=document.querySelector('.header');if(!header)return;
  const chooser=document.createElement('div');chooser.className='language-switcher';chooser.dataset.noTranslate='';
  const englishNames=['English','Hindi','Tamil','Telugu','Kannada','Malayalam'];
  chooser.innerHTML='<button type="button" id="site-language" class="language-trigger" aria-haspopup="menu" aria-expanded="false" aria-controls="language-options"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span class="language-label"></span><span class="language-chevron" aria-hidden="true">⌄</span></button><div class="language-popover" id="language-options" role="menu" aria-labelledby="language-menu-title" hidden><div id="language-menu-title" class="language-popup-title"></div><div class="language-option-grid" role="none">'+data.languages.map(([code,name],i)=>`<button type="button" role="menuitemradio" aria-checked="false" tabindex="-1" class="language-option" data-language="${code}"><span lang="${code}">${name}</span><small lang="en">${englishNames[i]}</small><span class="language-check" aria-hidden="true">✓</span></button>`).join('')+'</div></div>';
  header.insertBefore(chooser,header.querySelector('.color-menu'));
  const trigger=chooser.querySelector('.language-trigger'),menu=chooser.querySelector('.language-popover'),options=[...chooser.querySelectorAll('[data-language]')];
  function positionMenu(){const rect=chooser.getBoundingClientRect(),width=Math.min(360,innerWidth-32);menu.style.width=width+'px';menu.style.maxHeight=Math.max(160,innerHeight-rect.bottom-30)+'px';menu.style.left=(Math.max(16,Math.min(rect.right-width,innerWidth-width-16))-rect.left)+'px'}
  function closeMenu(focus=false){menu.hidden=true;trigger.setAttribute('aria-expanded','false');chooser.classList.remove('is-open');if(focus)trigger.focus({preventScroll:true})}
  function openMenu(){document.querySelectorAll('.color-menu[open]').forEach(control=>control.open=false);menu.hidden=false;positionMenu();trigger.setAttribute('aria-expanded','true');chooser.classList.add('is-open');options.find(option=>option.dataset.language===language)?.focus({preventScroll:true})}
  trigger.addEventListener('click',()=>menu.hidden?openMenu():closeMenu());
  menu.addEventListener('pointerdown',event=>{if(event.button===0&&event.target.closest('[data-language]'))event.preventDefault()});
  trigger.addEventListener('keydown',event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();openMenu()}});
  menu.addEventListener('keydown',event=>{const index=options.indexOf(document.activeElement);let next=null;if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%options.length;if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(index-1+options.length)%options.length;if(event.key==='Home')next=0;if(event.key==='End')next=options.length-1;if(next!==null){event.preventDefault();options[next].focus()}if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeMenu(true)}if(event.key==='Tab')closeMenu()});
  // Focusout can fire before a touch-generated click, reopening the trigger.
  // Close only once focus actually arrives outside the complete chooser.
  document.addEventListener('focusin',event=>{if(!chooser.contains(event.target))closeMenu()});
  document.addEventListener('click',event=>{if(!chooser.contains(event.target))closeMenu()});
  window.addEventListener('resize',()=>{if(!menu.hidden)positionMenu()},{passive:true});
  let selectionTimer=0;
  options.forEach(option=>option.addEventListener('click',()=>{apply(option.dataset.language,true);closeMenu(true);clearTimeout(selectionTimer);chooser.classList.remove('is-selected');void trigger.offsetWidth;chooser.classList.add('is-selected');selectionTimer=setTimeout(()=>chooser.classList.remove('is-selected'),700)}));
  const notice=document.createElement('p');notice.className='language-notice wrap';notice.dataset.noTranslate='';document.querySelector('main')?.prepend(notice);
  const status=document.createElement('span');status.className='sr-only';status.dataset.noTranslate='';status.setAttribute('role','status');chooser.append(status);
  const guide=document.querySelector('#panel-overview');let quickStart=null;
  if(guide&&document.body.dataset.game){quickStart=document.createElement('aside');quickStart.className='localized-quickstart';quickStart.dataset.noTranslate='';guide.prepend(quickStart)}
  function updateChrome(){document.documentElement.lang=language;document.documentElement.classList.toggle('localized',language!=='en');const name=data.languages.find(([code])=>code===language)[1];trigger.setAttribute('aria-label',t('Language')+': '+name);chooser.querySelector('.language-label').textContent=name;chooser.querySelector('.language-label').lang=language;chooser.querySelector('.language-popup-title').textContent=t('Choose your language');options.forEach(option=>option.setAttribute('aria-checked',String(option.dataset.language===language)));notice.hidden=language==='en';notice.textContent=t('Interface translated. Detailed guides and publisher announcements may remain in English.');if(quickStart){quickStart.hidden=language==='en';quickStart.replaceChildren();if(language!=='en'){const heading=document.createElement('strong'),body=document.createElement('p');heading.textContent=t('Quick start');body.textContent=data.quickStart[document.body.dataset.game]?.[codes.indexOf(language)]||'';quickStart.append(heading,body)}}}
  const pending=new Set();let frame=0;
  const observer=new MutationObserver(records=>{for(const record of records){if(record.target.nodeType===1&&record.target.closest(ignored))continue;if(record.target.nodeType===3&&record.target.parentElement?.closest(ignored))continue;if(record.type==='childList')record.addedNodes.forEach(node=>pending.add(node));else pending.add(record.target)}if(pending.size&&!frame)frame=requestAnimationFrame(flush)});
  const observe=()=>{if(language!=='en')observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']})};
  function flush(){frame=0;observer.disconnect();pending.forEach(translate);pending.clear();observe()}
  async function apply(next,save){if(!codes.includes(next))return;const request=++applyRequest;if(next!=='en'&&!translationsReady){trigger.setAttribute('aria-busy','true');try{await loadTranslations()}catch(error){status.textContent=error.message;return}finally{trigger.removeAttribute('aria-busy')}}if(request!==applyRequest)return;observer.disconnect();const previous=language;language=next;updateChrome();if(language!=='en'||previous!=='en')translate(document.body);if(save){try{localStorage.setItem('nexus-language',language)}catch{}status.textContent=t('Language saved on this device.')}observe()}
  apply(language,false);
  window.addEventListener('storage',event=>{if(event.key==='nexus-language')apply(event.newValue||'en',false)});
  window.NexusI18n={t,get language(){return language}};
})();

;
/* auth.js */
(() => {
  'use strict';
  const q=selector=>document.querySelector(selector),page=document.body.dataset.accountPage;
  const nav=q('.header>.button');let navLabel=null;if(nav){nav.href='/auth.html';nav.classList.add('account-nav');nav.innerHTML='<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg><span class="account-nav-label">Sign in</span>';navLabel=nav.querySelector('.account-nav-label');}
  async function api(action,body){let response;try{response=await fetch('/api/auth/'+action,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)})}catch{throw Error('Unable to reach sign-in. Check your connection and try again.')}
    const data=await response.json().catch(()=>({error:'The sign-in service did not respond. Please try again.'}));if(!response.ok){const error=Error(data.error||'Unable to complete this action.');error.status=response.status;throw error}return data;
  }
  function message(element,text,error=false){if(!element)return;element.hidden=!text;element.textContent=text;element.classList.toggle('is-error',error)}
  function headerUser(user){if(nav){nav.href=user?'/account.html':'/auth.html';navLabel.textContent=user?'My account':'Sign in'}}
  function nextPage(params,user,signup=false){const next=params.get('next');if(['feed','friends','chats','player'].includes(next)){const target=new URL('/'+next+'.html',location.origin),id=params.get(next==='player'?'player':'friend');if((next==='player'||next==='chats')&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id||''))target.searchParams.set(next==='player'?'id':'friend',id);return target.pathname+target.search}return !signup&&params.has('admin')&&user.role==='admin'?'/admin.html':'/account.html'}
  async function submit(form,action,status,success){if(form.dataset.busy)return;const values=Object.fromEntries(new FormData(form));if('confirmation' in values&&values.password!==values.confirmation){message(status,'The passwords do not match.',true);return}delete values.confirmation;form.dataset.busy='true';const buttons=[...form.querySelectorAll('button')];buttons.forEach(button=>button.disabled=true);form.setAttribute('aria-busy','true');message(status,'Please wait…');try{const result=await api(action,values);form.querySelectorAll('input[type=password]').forEach(input=>input.value='');message(status,result.message||'Signed in. Opening your account…');await success?.(result)}catch(error){message(status,error.message,true)}finally{delete form.dataset.busy;form.removeAttribute('aria-busy');buttons.forEach(button=>button.disabled=false)}}
  if(page==='auth'){
    const status=q('#auth-status'),params=new URLSearchParams(location.search);let mode='login';
    const labels={login:['Good to see you.','Sign in with your email and password. No OTP needed.'],signup:['Make yourself at home.','Create your account and start playing. Verify your email later if you choose.'],resend:['Verify your email.','For older accounts still awaiting a confirmation link.'],forgot:['Reset your password.','We’ll email you a link to choose a new password.']};
    function choose(next){mode=next;q('.auth-new-player').hidden=mode!=='login';for(const value of ['login','signup','forgot','resend'])q('#auth-'+value).hidden=value!==mode;q('#auth-heading').textContent=labels[mode][0];q('#auth-description').textContent=params.has('admin')&&mode==='login'?'Use the verified account reserved for the Nexus administrator.':labels[mode][1];q('.auth-tabs').hidden=!['login','signup'].includes(mode);document.querySelectorAll('.auth-tabs [data-auth-mode]').forEach(button=>{const active=button.dataset.authMode===mode;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1});message(status,'')}
    document.querySelectorAll('[data-auth-mode]').forEach(button=>button.addEventListener('click',()=>{if(['resend','forgot'].includes(button.dataset.authMode))q('#auth-'+button.dataset.authMode+' input[name=email]').value=q('#auth-login input[name=email]').value;choose(button.dataset.authMode)}));
    q('.auth-tabs').addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();choose(event.key==='Home'?'login':event.key==='End'?'signup':mode==='login'?'signup':'login');q('#auth-'+mode+'-tab').focus()}});
    q('#auth-login').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'login',status,result=>{headerUser(result.user);location.assign(nextPage(params,result.user))})});
    q('#auth-signup').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'signup',status,result=>{if(result.user){headerUser(result.user);location.assign(nextPage(params,result.user,true))}else{q('#auth-resend input[name=email]').value=q('#auth-signup input[name=email]').value;choose('resend');message(status,result.message)}})});
    q('#auth-forgot').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'forgot',status)});
    q('#auth-resend').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'resend',status)});
    choose(['signup','resend','forgot'].includes(params.get('mode'))?params.get('mode'):'login');
    if(params.has('error')){const recovery=params.get('error')==='recovery';choose(recovery?'forgot':'resend');message(status,recovery?'This reset link has expired, was already used, or was opened in another browser. Request a new reset link below, then open the newest email in this browser.':'This verification link is invalid or expired. Request a fresh link below and open it in this browser.',true)}
    api('config').then(config=>{if(!config.configured||!config.available||!config.emailEnabled){message(status,!config.configured?'Sign-in setup is not complete yet. Please try again later.':!config.available?'Nexus cannot connect to sign-in. The site administrator needs to check the Supabase connection.':'Email sign-in is currently unavailable. Please contact the site administrator.',true);document.querySelectorAll('.auth-submit').forEach(button=>button.disabled=true)}}).catch(error=>message(status,error.message,true));
  }
  window.NexusAccount={ready:(async()=>{
    try{
      const {user}=await api('session');headerUser(user);
      if(page==='reset'){
        const allowed=user&&(await api('recovery')).allowed;
        if(!allowed){message(q('#reset-status'),'Request a fresh password reset link, then open the newest email in the same browser.',true);q('#reset-request-link').hidden=false;return user}
        message(q('#reset-status'),'Choose a new password to finish resetting your account.');q('#reset-form').hidden=false;
        q('#reset-form').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'password',q('#reset-status'),()=>{q('#reset-form').hidden=true;q('#reset-complete').hidden=false})});
        q('#reset-form input').focus({preventScroll:true});
      }
      if(page==='account'){
        if(!user){message(q('#account-status'),'Sign in to view your account.');q('#account-login-link').hidden=false;return}
        q('#account-content').hidden=false;message(q('#account-status'),'');q('#account-name').textContent=user.name;q('#account-email').textContent=user.email;q('#account-role').textContent=user.role==='admin'?'Administrator':'Player';q('#admin-link').hidden=user.role!=='admin';
        q('#account-email-status').textContent=user.verified?'Verified':'Not verified — optional';q('#email-verification-form').hidden=user.verified;
        q('#email-verification-form').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'verify',q('#email-verification-status'))});
        const accountParams=new URLSearchParams(location.search);
        if(accountParams.has('verified')&&user.verified)message(q('#email-verification-status'),'Your email is verified.');
        if(accountParams.get('verification')==='failed')message(q('#email-verification-status'),'This link could not complete verification. Stay signed in and request a fresh link. Email delivery and verification setup must be available.',true);
        q('#sign-out').addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;try{await api('logout',{});location.replace('/auth.html')}catch(error){message(q('#account-status'),error.message,true);button.disabled=false}});
        q('#password-form').addEventListener('submit',event=>{event.preventDefault();submit(event.currentTarget,'password',q('#password-status'))});
        if(accountParams.has('reset'))location.replace('/reset-password.html');
      }
      if(page==='admin'){
        const data=await api('admin');q('#admin-content').hidden=false;message(q('#admin-status'),'');q('#admin-name').textContent=data.user.name;q('#admin-email').textContent=data.user.email;
      }
      return user;
    }catch(error){if(page==='reset'){message(q('#reset-status'),error.message,true);q('#reset-request-link').hidden=false}if(page==='account'){message(q('#account-status'),error.message,true);q('#account-login-link').hidden=false}if(page==='admin'){message(q('#admin-status'),error.message,true);q('#admin-login-link').hidden=false}}
    return null;
  })()};
})();

;
/* pictures.js */
(() => {
 'use strict';
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 async function api(route,body){const r=await fetch('/api/media/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(25000)}).catch(()=>{throw Error('Picture sharing is temporarily unavailable.')});const data=await r.json().catch(()=>({error:'Picture sharing is temporarily unavailable.'}));if(!r.ok)throw Error(data.error||'Unable to complete this action.');return data}
 function photo(id,alt,cls='feed-photo'){const img=el('img',cls);img.src='/api/media/image?id='+encodeURIComponent(id);img.alt=alt;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.hidden=true);return img}
 function picker(purpose){const node=el('div','picture-picker'+(purpose==='avatar'?' picture-picker-avatar':'')),label=el('label','',purpose==='avatar'?'Choose profile picture':'Add a picture (optional)'),input=el('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';label.append(input);const hint=el('p','feed-feedback','JPEG, PNG or WebP, up to 10 MB. Pictures are resized for faster loading. No nudity, sexual content, graphic violence, or private information. Pictures are public immediately after upload.'),status=el('p','feed-feedback');status.setAttribute('role','status');const preview=el('img','picture-preview');preview.alt='Your selected picture';preview.hidden=true;const clear=el('button','feed-action','Remove picture');clear.type='button';clear.hidden=true;let data=null,id=null,problem=null,uploadedStatus=null,processing=Promise.resolve();
  function reset(){input.value='';data=null;id=null;problem=null;uploadedStatus=null;preview.hidden=true;preview.removeAttribute('src');clear.hidden=true;status.textContent=''}clear.addEventListener('click',reset);
  input.addEventListener('change',()=>{data=null;id=null;problem=null;uploadedStatus=null;preview.hidden=true;clear.hidden=!input.files.length;status.textContent='';status.classList.remove('is-error');const file=input.files[0];if(!file)return;processing=(async()=>{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)throw Error('Choose a JPEG, PNG or WebP picture up to 10 MB.');status.textContent='Preparing picture…';const bitmap=await createImageBitmap(file);try{if(bitmap.width*bitmap.height>32000000)throw Error('Choose a smaller picture (up to 32 megapixels).');const limit=purpose==='avatar'?512:1280,scale=Math.min(1,limit/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#151b12';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);let quality=.84,url;do{url=canvas.toDataURL('image/jpeg',quality);quality-=.12}while(url.length>699080&&quality>.2);if(url.length>699080)throw Error('Choose a less detailed or smaller picture.');data=url.split(',')[1];preview.src=url;preview.hidden=false;status.textContent='Ready to upload.'}finally{bitmap.close()}})().catch(e=>{problem=e.message;status.textContent=problem;status.classList.add('is-error')})});
  node.append(label,preview,clear,hint,status);return {node,reset,async upload(){await processing;if(problem)throw Error(problem);if(!data)return null;if(!id){const result=await api('upload',{purpose,data});id=result.id;uploadedStatus=result.status}if(uploadedStatus!=='approved')throw Error('Instant publishing is awaiting the site database update. Your upload has been saved privately; please try again after setup is complete.');return id}};
 }
 window.NexusPictures={picker,photo,api};
 async function profile(user){const account=document.querySelector('#account-content');if(!account||!user)return;const section=el('section','auth-card profile-picture-card'),heading=el('h2','', 'Your profile picture'),current=el('div','profile-current'),control=picker('avatar'),button=el('button','button outline','Save profile picture'),status=el('p','feed-feedback');button.type='button';status.setAttribute('role','status');section.append(heading,current,control.node,button,status);account.prepend(section);
  async function refresh(){const data=await api('profile');current.replaceChildren();if(data.avatarId)current.append(photo(data.avatarId,'Your profile picture','profile-photo'));else current.append(el('span','feed-avatar',user.name.slice(0,1).toUpperCase()));if(data.submissions?.length){const last=data.submissions[0];current.append(el('p','feed-feedback',last.status==='approved'?'Your profile picture is visible to the community.':last.status==='rejected'?'This picture was removed. Choose another picture that follows the community rules.':'This older upload is awaiting the site setup update.'))}}
  button.addEventListener('click',async()=>{button.disabled=true;status.textContent='';try{const id=await control.upload();if(!id)throw Error('Choose a picture first.');await refresh();control.reset();status.textContent='Profile picture saved.'}catch(e){status.textContent=e.message}finally{button.disabled=false}});refresh().catch(e=>status.textContent=e.message);
 }
 async function moderation(user){const root=document.querySelector('#admin-content');if(!root||user?.role!=='admin')return;const section=el('section','auth-card moderation-card'),heading=el('h2','', 'Community moderation'),intro=el('p','', 'New posts and pictures publish immediately. Remove nudity, sexual content, graphic violence, harassment, or private information by selecting Remove.'),refresh=el('button','button outline','Refresh queue'),status=el('p','feed-feedback'),list=el('div');status.setAttribute('role','status');refresh.type='button';const filter=el('select');filter.setAttribute('aria-label','Review status');for(const state of ['approved','pending','rejected']){const option=el('option','',state==='pending'?'Pending review':state==='approved'?'Published content':'Removed content');option.value=state;filter.append(option)}section.append(heading,intro,filter,refresh,status,list);root.after(section);
  async function load(){refresh.disabled=true;status.textContent='Loading review queue…';try{const rows=await api('queue?status='+filter.value);list.replaceChildren();for(const item of rows){const card=el('article','moderation-item'),type=el('span','feed-badge',item.kind.toUpperCase()),text=el('p','feed-body',item.content),actions=el('div','feed-actions');card.append(type,text);if(item.image_id){const preview=el('div'),show=el('button','feed-action','Preview picture (may contain sensitive content)');show.type='button';show.addEventListener('click',()=>{preview.replaceChildren(photo(item.image_id,'Picture awaiting moderation'));show.hidden=true});card.append(show,preview)}for(const decision of ['approved','rejected']){const b=el('button','feed-action',decision==='approved'?'Restore / publish':'Remove');b.type='button';b.addEventListener('click',async()=>{actions.querySelectorAll('button').forEach(n=>n.disabled=true);try{await api('review',{id:item.id,kind:item.kind,status:decision});card.remove();status.textContent='Review saved. Refresh to load more submissions.'}catch(e){status.textContent=e.message;actions.querySelectorAll('button').forEach(n=>n.disabled=false)}});actions.append(b)}card.append(actions);list.append(card)}status.textContent=rows.length?'Showing up to 30 submissions. Removing a published item hides it from public view.':'No submissions in this category.'}catch(e){status.textContent=e.message}finally{refresh.disabled=false}}
  refresh.addEventListener('click',load);filter.addEventListener('change',load);load();
 }
 window.NexusAccount.ready.then(user=>{profile(user);moderation(user)});
})();

;
/* feed.js */
(() => {
 'use strict';if(!document.body.hasAttribute('data-feed-page'))return;
 const q=s=>document.querySelector(s),games={general:'All gaming',bgmi:'BGMI Mobile',codm:'COD Mobile',freefire:'Free Fire',valorant:'Valorant',codpc:'COD PC',pubgpc:'PUBG PC'};let user=null,next=null,loading=false,sequence=0;
 const focus=new URLSearchParams(location.search).get('post');q('#feed-all').hidden=!focus;
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
 function profileLink(id,node,extra=''){if(!/^[a-f0-9-]{36}$/i.test(id||''))return node;const link=el('a','community-player-link '+extra);link.href='/player.html?id='+encodeURIComponent(id);link.setAttribute('aria-label','View player profile');link.append(node);return link}
 function note(node,text,error=false){node.textContent=text;node.classList.toggle('is-error',error)}
 function action(text,fn){const b=el('button','feed-action',text);b.type='button';b.addEventListener('click',fn);return b}
 async function api(route,body){const r=await fetch('/api/feed/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)}).catch(()=>{throw Error('Unable to reach the community. Check your connection and try again.')});const data=await r.json().catch(()=>{throw Error('The community is temporarily unavailable. Please try again shortly.')});if(!r.ok)throw Error(data.error||'Please try again.');return data}
 function signin(node){const a=el('a','', 'Sign in to join the conversation ↗');a.href='/auth.html?next=feed';node.append(a)}
 function time(value){const t=el('time','feed-time',new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}));t.dateTime=value;return t}
 async function busy(button,status,fn){if(button.disabled)return;button.disabled=true;note(status,'');try{await fn()}catch(e){note(status,e.message,true)}finally{button.disabled=false}}
 function card(post){
  const article=el('article','feed-post');article.dataset.post=post.id;const head=el('div','feed-post-head'),info=el('div');head.append(profileLink(post.author_id,post.avatar_id?window.NexusPictures.photo(post.avatar_id,'Profile picture of '+post.author_name,'feed-avatar feed-avatar-photo'):el('span','feed-avatar',(post.author_name||'P').slice(0,1).toUpperCase()),'feed-avatar-link'));info.append(profileLink(post.author_id,el('strong','feed-author',post.author_name)),time(post.created_at));head.append(info);const badges=el('div','feed-badges');badges.append(el('span','feed-badge',post.kind==='improvement'?'IMPROVEMENT':'SUGGESTION'),el('span','feed-badge',games[post.game]||post.game));if(post.status&&post.status!=='approved')badges.append(el('span','feed-badge','Review: '+post.status));const actions=el('div','feed-actions'),status=el('p','feed-feedback');status.setAttribute('role','status');const comments=el('section','feed-comments');comments.hidden=true;comments.setAttribute('aria-label','Comments');
  const like=action('♡ Like · '+post.like_count,()=>{if(!user){note(status,'Sign in to like this post.');signin(status);return}busy(like,status,async()=>{const data=await api('like',{postId:post.id,liked:!post.liked});if(!data.post)throw Error('That post is no longer available.');post=data.post;update()})});
  const discuss=action('Comments · '+post.comment_count,()=>{comments.hidden=!comments.hidden;discuss.setAttribute('aria-expanded',String(!comments.hidden));if(!comments.hidden&&!comments.dataset.loaded)loadComments()});discuss.setAttribute('aria-expanded','false');
  function update(){like.textContent=(post.liked?'♥ Liked':'♡ Like')+' · '+post.like_count;like.setAttribute('aria-pressed',String(post.liked));discuss.textContent='Comments · '+post.comment_count}update();
  const share=action('↗ Share',()=>busy(share,status,async()=>{const url=new URL('/feed.html',location.origin);url.searchParams.set('post',post.id);if(navigator.share){try{await navigator.share({title:'Nexus community',url:url.href})}catch(e){if(e.name!=='AbortError')throw e}}else if(navigator.clipboard){await navigator.clipboard.writeText(url.href);note(status,'Post link copied.')}else{note(status,url.href)}}));actions.append(like,discuss,share);
  if(post.can_delete&&user){const del=action('Delete',()=>{if(confirm('Delete this post and its comments?'))busy(del,status,async()=>{await api('delete-post',{postId:post.id});article.remove();if(!q('#feed-posts').children.length)note(q('#feed-status'),'No posts yet. Share the first improvement or suggestion.')})});del.classList.add('feed-delete');actions.append(del)}
  const list=el('div'),commentStatus=el('p','feed-feedback');commentStatus.setAttribute('role','status');let after=null;
  const more=action('More comments',()=>loadComments(true));more.hidden=true;comments.append(list,more,commentStatus);
  async function loadComments(append=false){more.disabled=true;note(commentStatus,'Loading comments…');try{const params=new URLSearchParams({post:post.id});if(append&&after)params.set('cursor',after);const data=await api('comments?'+params);if(!append)list.replaceChildren();for(const c of data.items){const item=el('div','feed-comment'),meta=el('div');if(c.avatar_id)meta.append(profileLink(c.author_id,window.NexusPictures.photo(c.avatar_id,'Profile picture','feed-avatar feed-avatar-photo'),'feed-avatar-link'));meta.append(profileLink(c.author_id,el('strong','feed-author',c.author_name)),time(c.created_at));if(c.status&&c.status!=='approved')meta.append(el('span','feed-badge','Review: '+c.status));item.append(meta,el('p','feed-body',c.content));if(c.can_delete&&user){const del=action('Delete comment',()=>{if(confirm('Delete this comment?'))busy(del,commentStatus,async()=>{const result=await api('delete-comment',{commentId:c.id});item.remove();if(result.post){post=result.post;update()}})});del.classList.add('feed-delete');item.append(del)}list.append(item)}after=data.nextCursor;more.hidden=!after;comments.dataset.loaded='true';note(commentStatus,list.children.length?'':'No comments yet. Start the conversation.')}catch(e){note(commentStatus,e.message,true);more.hidden=false;more.textContent='Retry comments'}finally{more.disabled=false}}
  if(user){const form=el('form','feed-comment-form'),label=el('label','', 'Add a comment'),input=el('textarea');input.rows=2;input.required=true;input.maxLength=800;input.placeholder='Share a helpful reply…';label.append(input);const send=el('button','feed-action','Post comment');send.type='submit';form.append(label,send);form.addEventListener('submit',event=>{event.preventDefault();busy(send,commentStatus,async()=>{const result=await api('comments',{postId:post.id,content:input.value});input.value='';if(result.post){post=result.post;update()}await loadComments()})});comments.append(form)}else signin(comments);
  article.append(head,badges,el('p','feed-body',post.content));if(post.image_id){if(post.image_status==='approved')article.append(window.NexusPictures.photo(post.image_id,'Gaming picture shared by '+post.author_name));else article.append(el('p','feed-feedback','Picture: '+(post.image_status||'pending review')))}article.append(actions,status,comments);return article;
 }
 async function load(append=false){if(append&&loading)return;const request=++sequence;loading=true;q('#feed-more').disabled=true;note(q('#feed-status'),'Loading the community…');try{const params=new URLSearchParams({game:q('#feed-game').value,kind:q('#feed-kind').value});if(focus)params.set('post',focus);if(append&&next)params.set('cursor',next);const data=await api('posts?'+params);user=await window.NexusAccount.ready;if(request!==sequence)return;if(!append)q('#feed-posts').replaceChildren();data.items.forEach(p=>q('#feed-posts').append(card(p)));next=data.nextCursor;q('#feed-more').hidden=!next;note(q('#feed-status'),q('#feed-posts').children.length?'':focus?'This post is no longer available.':'No posts yet. Share the first improvement or suggestion.')}catch(e){if(request===sequence)note(q('#feed-status'),e.message,true)}finally{if(request===sequence){loading=false;q('#feed-more').disabled=false}}}
 q('#feed-refresh').addEventListener('click',()=>load());q('#feed-game').addEventListener('change',()=>load());q('#feed-kind').addEventListener('change',()=>load());q('#feed-more').addEventListener('click',()=>load(true));
 const composer=q('#feed-composer'),input=q('#feed-content'),picture=window.NexusPictures.picker('post');input.after(picture.node);input.addEventListener('input',()=>q('#feed-count').textContent=input.value.length+' / 2000');composer.addEventListener('submit',event=>{event.preventDefault();busy(composer.querySelector('button[type=submit]'),q('#feed-compose-status'),async()=>{const imageId=await picture.upload();const result=await api('posts',{...Object.fromEntries(new FormData(composer)),...(imageId?{imageId}:{})});picture.reset();input.value='';q('#feed-count').textContent='0 / 2000';note(q('#feed-compose-status'),result.post?.status==='approved'?'Published. Thanks for sharing!':'Your post was saved privately. Instant publishing is awaiting the site database update.');if(focus){location.assign('/feed.html');return}q('#feed-game').value='all';q('#feed-kind').value='all';await load()})});
 (async()=>{const initialLoad=load();user=await window.NexusAccount.ready;const access=q('#feed-access');if(user){access.hidden=true;composer.hidden=false;q('#feed-greeting').textContent='What did you learn, '+user.name+'?'}else{access.replaceChildren(el('h2','', 'Your experience could help someone.'),el('p','feed-feedback','Create an account to post, like, and comment. Everyone can read the feed.'));signin(access)}await initialLoad})();
})();

;
/* social.js */
(() => {
 'use strict';
 const q=s=>document.querySelector(s),mode=document.body.dataset.accountPage;if(!['account','friends'].includes(mode))return;
 const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
 async function api(route,body){const r=await fetch('/api/social/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)}).catch(()=>{throw Error('Unable to reach friends. Check your connection and try again.')});const data=await r.json().catch(()=>({error:'Friends are temporarily unavailable.'}));if(!r.ok)throw Error(data.error||'Unable to complete this action.');return data}
 const message=(node,text,error=false)=>{node.textContent=text;node.hidden=!text;node.classList.toggle('is-error',error)};
 window.NexusAccount.ready.then(async user=>{
  if(mode==='account'){
   if(!user)return;const form=q('#username-form'),status=q('#username-status'),input=form.elements.username;
   form.addEventListener('submit',async event=>{event.preventDefault();const button=form.querySelector('button');button.disabled=true;message(status,'Saving username…');try{const result=await api('profile',{username:input.value});input.value=result.profile.username;message(status,'Your username is @'+result.profile.username+'. Other players can find you by this name.')}catch(e){message(status,e.message,true)}finally{button.disabled=false}});
   try{const data=await api('profile');input.value=data.profile.username||'';message(status,data.profile.username?'Your username is @'+data.profile.username+'.':'Choose a username so other players can find you.')}catch(e){message(status,e.message,true)}return;
  }
  const status=q('#friends-status');if(!user){message(status,'Sign in to find players and manage your friend requests.');q('#friends-signin').hidden=false;return}
  q('#friends-content').hidden=false;const pages={};let handle=null,searchTerm='',searchVersion=0,busy=false;
  function person(item,kind){const row=el('li','friend-row'),identity=el('div','friend-identity'),name=el('a','friend-profile-link', '@'+item.username);name.href='/player.html?id='+encodeURIComponent(item.user_id);
   if(item.avatar_id)identity.append(window.NexusPictures.photo(item.avatar_id,'Profile picture for '+item.username,'profile-photo'));else identity.append(el('span','feed-avatar',item.username.slice(0,1).toUpperCase()));identity.append(name);row.append(identity);
   const actions=el('div','friend-actions');if(kind==='friends'||item.relationship==='friend'){const chat=el('a','neon-nav-link','Message ↗');chat.href='/chats.html?friend='+encodeURIComponent(item.request_id||item.id);actions.append(chat)}let choices=[];
   if(kind==='search'){choices=item.relationship==='incoming'?[['accept','Accept'],['decline','Decline']]:item.relationship==='outgoing'?[['cancel','Cancel request']]:item.relationship==='friend'?[['remove','Remove friend']]:[['request','Add friend']];}
   else choices=kind==='incoming'?[['accept','Accept'],['decline','Decline']]:kind==='outgoing'?[['cancel','Cancel request']]:[['remove','Remove friend']];
   for(const [action,label]of choices){const button=el('button','feed-action',label);button.type='button';button.disabled=!handle;button.addEventListener('click',()=>act(action,item));actions.append(button)}row.append(actions);return row;
  }
  function render(kind,append=false){const data=pages[kind],list=q('#'+kind+'-list');if(!append)list.replaceChildren();for(const item of data.items)list.append(person(item,kind));const empty=q('#'+kind+'-empty');message(empty,list.children.length?'':kind==='friends'?'No friends yet. Find a player above to send your first request.':kind==='incoming'?'No incoming requests.':'No sent requests.');q('#'+kind+'-more').hidden=!data.nextCursor;}
  async function load(){const data=await api('dashboard');handle=data.profile.username;q('#friends-setup').hidden=!!handle;q('#friends-username').textContent=handle?'Your username: @'+handle:'You haven’t chosen a username yet.';for(const kind of ['incoming','outgoing','friends']){pages[kind]=data[kind];render(kind)}}
  async function search(){const version=++searchVersion;message(q('#player-search-status'),'Searching players…');try{const data=await api('search?q='+encodeURIComponent(searchTerm));if(version!==searchVersion)return;q('#player-search-results').replaceChildren(...data.items.map(item=>person(item,'search')));message(q('#player-search-status'),data.items.length?'Showing up to 12 matching players.':'No players found. Check the username and try again.')}catch(e){if(version===searchVersion)message(q('#player-search-status'),e.message,true)}}
  async function act(action,item){if(busy)return;if(action==='remove'&&!window.confirm('Remove @'+item.username+' from your friends?'))return;busy=true;document.querySelectorAll('.friend-actions button').forEach(b=>b.disabled=true);message(status,'Updating your connections…');try{const data=await api(action,action==='request'?{username:item.username}:{requestId:item.request_id||item.id});await load();if(searchTerm)await search();message(status,data.message)}catch(e){message(status,e.message,true)}finally{busy=false;document.querySelectorAll('.friend-actions button').forEach(b=>b.disabled=!handle)}}
  q('#player-search-form').addEventListener('submit',async event=>{event.preventDefault();searchTerm=q('#player-search').value.trim().replace(/^@/,'').toLowerCase();const button=event.currentTarget.querySelector('button');button.disabled=true;try{await search()}finally{button.disabled=false}});
  q('#friends-refresh').addEventListener('click',async event=>{event.currentTarget.disabled=true;message(status,'Refreshing connections…');try{await load();message(status,'Connections updated.')}catch(e){message(status,e.message,true)}finally{event.currentTarget.disabled=false}});
  for(const kind of ['incoming','outgoing','friends'])q('#'+kind+'-more').addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;try{const data=await api('connections?kind='+kind+'&cursor='+encodeURIComponent(pages[kind].nextCursor));pages[kind]=data[kind];render(kind,true)}catch(e){message(status,e.message,true)}finally{button.disabled=false}});
  try{await load();message(status,'')}catch(e){message(status,e.message,true)}
 });
})();

;
/* chat.js */
(() => {
 'use strict';if(document.body.dataset.accountPage!=='chats')return;
 const q=s=>document.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n},uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
 const note=(node,text,error=false)=>{node.textContent=text;node.hidden=!text;node.classList.toggle('is-error',error)};
 async function api(route,body){let r;try{r=await fetch('/api/chat/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)})}catch{throw Error('Connection interrupted. Your draft is still here; retry to confirm delivery.')}const data=await r.json().catch(()=>({error:'Messages are temporarily unavailable.'}));if(!r.ok){const e=Error(data.error||'Unable to load messages.');e.status=r.status;throw e}return data}
 window.NexusAccount.ready.then(async user=>{
  if(!user){note(q('#chat-status'),'Sign in to read and send private messages.');q('#chat-signin').hidden=false;return}
  q('#chat-content').hidden=false;note(q('#chat-status'),'');const form=q('#chat-send-form'),input=q('#chat-message'),log=q('#chat-messages'),drafts=new Map(),seen=new Set();let active=null,version=0,latest=null,older=null,inboxNext=null,reading=false,inboxBusy=false,sendBusy=false,timer=null,stopped=false,lastInbox=0;
  const nearBottom=()=>log.scrollHeight-log.scrollTop-log.clientHeight<90;
  function bottom(){log.scrollTop=log.scrollHeight;q('#chat-new').hidden=true}
  function bubble(item){if(seen.has(item.id))return;seen.add(item.id);const row=el('article','chat-bubble'+(item.sender_id===user.id?' is-mine':'')),text=el('p','',item.content),time=el('time','',new Date(item.created_at).toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'}));row.dataset.order=item.created_at+'|'+item.id;time.dateTime=item.created_at;row.append(text,time);const later=[...log.children].find(node=>node.dataset.order>row.dataset.order);log.insertBefore(row,later||null)}
  function schedule(delay=5000){clearTimeout(timer);if(!stopped&&!document.hidden)timer=setTimeout(tick,delay)}
  function fail(error){if(error.status===401){q('#chat-content').hidden=true;q('#chat-signin').hidden=false;log.replaceChildren();active=null;note(q('#chat-status'),'Your session ended. Sign in again.',true)}else if(error.status===403){log.replaceChildren();seen.clear();form.hidden=true;active=null;note(q('#chat-room-status'),error.message,true)}else note(q('#chat-room-status'),error.message,true)}
  async function inbox(append=false){if(inboxBusy)return;inboxBusy=true;try{const data=await api('inbox'+(append&&inboxNext?'?before='+encodeURIComponent(inboxNext):''));if(!append)q('#chat-conversations').replaceChildren();for(const item of data.items){const row=el('li'),button=el('button','chat-conversation'),identity=el('span','chat-conversation-identity'),details=el('span');button.type='button';button.dataset.friend=item.id;button.setAttribute('aria-pressed',String(active===item.id));identity.append(item.avatar_id?window.NexusPictures.photo(item.avatar_id,'Profile picture for '+item.username,'profile-photo'):el('span','feed-avatar',item.username.slice(0,1).toUpperCase()));details.append(el('strong','', '@'+item.username),el('span','chat-preview',item.last_message||'Start a conversation'));identity.append(details);button.append(identity);button.addEventListener('click',()=>open(item.id));row.append(button);q('#chat-conversations').append(row)}inboxNext=data.nextCursor;q('#chat-inbox-more').hidden=!inboxNext;note(q('#chat-inbox-status'),q('#chat-conversations').children.length?'':'No accepted friends yet. Add a friend to start messaging.');lastInbox=Date.now()}catch(e){note(q('#chat-inbox-status'),e.message,true)}finally{inboxBusy=false}}
  function peer(data){q('#chat-peer').textContent='@'+data.username;q('#chat-peer-profile').href='/player.html?id='+encodeURIComponent(data.user_id);q('#chat-peer-profile').hidden=false}
  async function open(id){if(!uuid.test(id)||sendBusy)return;if(active){const old=drafts.get(active)||{};drafts.set(active,{...old,text:input.value})}const request=++version;active=id;latest=null;older=null;reading=true;seen.clear();log.replaceChildren();form.hidden=true;q('#chat-peer-profile').hidden=true;q('#chat-older').hidden=true;q('#chat-peer').textContent='Opening conversation…';note(q('#chat-room-status'),'Loading messages…');input.value=drafts.get(id)?.text||'';q('#chat-count').textContent=input.value.length+' / 2000 · Enter to send, Shift+Enter for a new line';
   const url=new URL(location.href);url.searchParams.set('friend',id);history.replaceState(null,'',url.pathname+url.search);document.querySelectorAll('.chat-conversation').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.friend===id)));
   try{const data=await api('messages?friend='+id);if(request!==version)return;peer(data.peer);data.items.forEach(bubble);latest=data.latestCursor;older=data.olderCursor;q('#chat-older').hidden=!older;form.hidden=false;note(q('#chat-room-status'),data.items.length?'':'No messages yet. Say hello!');bottom();if(matchMedia('(max-width:800px)').matches)q('.chat-room').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}catch(e){if(request===version)fail(e)}finally{if(request===version){reading=false;schedule()}}
  }
  async function tick(){if(stopped||document.hidden)return;const generation=version;let delay=5000;try{if(active&&!reading&&!sendBusy){reading=true;const request=version,id=active,stick=nearBottom(),data=await api('messages?friend='+id+(latest?'&after='+encodeURIComponent(latest):''));if(request===version&&active===id){peer(data.peer);form.hidden=false;data.items.forEach(bubble);note(q('#chat-room-status'),seen.size?'':'No messages yet. Say hello!');if(data.latestCursor)latest=data.latestCursor;if(!older&&data.olderCursor){older=data.olderCursor;q('#chat-older').hidden=false}if(data.items.length){note(q('#chat-room-status'),'');if(stick)bottom();else q('#chat-new').hidden=false}delay=data.moreNew?250:5000}}if(Date.now()-lastInbox>=15000)await inbox()}catch(e){if(generation===version)fail(e)}finally{if(generation===version)reading=false;schedule(delay)}}
  input.addEventListener('input',()=>{q('#chat-count').textContent=input.value.length+' / 2000 · Enter to send, Shift+Enter for a new line';if(active){const d=drafts.get(active)||{};drafts.set(active,{...d,text:input.value})}});
  input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();if(input.value.trim()&&!sendBusy)form.requestSubmit()}});
  form.addEventListener('submit',async event=>{event.preventDefault();if(sendBusy||!active||!input.value.trim())return;const id=active,text=input.value.trim(),old=drafts.get(id),clientId=old?.sentText===text&&old?.clientId?old.clientId:crypto.randomUUID();drafts.set(id,{text:input.value,sentText:text,clientId});sendBusy=true;const button=form.querySelector('button');button.disabled=true;note(q('#chat-send-status'),'Sending…');try{const data=await api('send',{friendshipId:id,content:text,clientId});if(active===id){bubble(data.message);bottom();if(input.value.trim()===text){input.value='';drafts.delete(id);q('#chat-count').textContent='0 / 2000 · Enter to send, Shift+Enter for a new line'}note(q('#chat-send-status'),'Message sent.')}await inbox()}catch(e){note(q('#chat-send-status'),e.message,true);if(e.status===401||e.status===403)fail(e)}finally{sendBusy=false;button.disabled=false;schedule(250)}});
  q('#chat-older').addEventListener('click',async event=>{if(!active||!older||reading)return;const button=event.currentTarget,id=active,request=version,height=log.scrollHeight,top=log.scrollTop;button.disabled=true;reading=true;try{const data=await api('messages?friend='+id+'&before='+encodeURIComponent(older));if(request!==version)return;data.items.forEach(bubble);older=data.olderCursor;button.hidden=!older;log.scrollTop=top+log.scrollHeight-height}catch(e){if(request===version)fail(e)}finally{button.disabled=false;if(request===version)reading=false}});
  q('#chat-new').addEventListener('click',bottom);q('#chat-inbox-more').addEventListener('click',()=>inbox(true));q('#chat-refresh').addEventListener('click',async()=>{await inbox();if(active)await tick()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else {stopped=false;schedule(0)}});window.addEventListener('pagehide',()=>{stopped=true;clearTimeout(timer)});window.addEventListener('pageshow',()=>{stopped=false;schedule(0)});
  await inbox();const requested=new URLSearchParams(location.search).get('friend');if(requested&&uuid.test(requested))await open(requested);else schedule();
 });
})();

;
/* player.js */
(() => {
 'use strict';if(document.body.dataset.accountPage!=='player')return;const q=s=>document.querySelector(s),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n},id=new URLSearchParams(location.search).get('id'),uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
 const note=(node,text,error=false)=>{node.textContent=text;node.hidden=!text;node.classList.toggle('is-error',error)};
 async function api(route,body){const r=await fetch('/api/social/'+route,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(20000)}).catch(()=>{throw Error('Unable to reach this profile. Check your connection and try again.')});const data=await r.json().catch(()=>({error:'This profile is temporarily unavailable.'}));if(!r.ok)throw Error(data.error||'Unable to load player profile.');return data}
 window.NexusAccount.ready.then(async user=>{
  if(!uuid.test(id||'')){note(q('#player-status'),'Player profile not found.',true);return}
  if(!user){q('#player-signin').href='/auth.html?next=player&player='+encodeURIComponent(id);q('#player-signin').hidden=false;note(q('#player-status'),'Sign in to view player profiles and connect with the community.');return}
  let busy=false;
  function link(label,url){const a=el('a',url.startsWith('/chats.html')?'neon-nav-link':'button outline',label);a.href=url;q('#player-actions').append(a)}
  function action(label,route,player){const button=el('button','button primary',label);button.type='button';button.addEventListener('click',async()=>{if(busy)return;if(route==='remove'&&!confirm('Remove this player from your friends?'))return;busy=true;button.disabled=true;try{const data=await api(route,route==='request'?{username:player.username}:{requestId:player.request_id});await load();note(q('#player-action-status'),data.message)}catch(e){note(q('#player-action-status'),e.message,true)}finally{busy=false;button.disabled=false}});q('#player-actions').append(button)}
  async function load(){const {player}=await api('player?id='+encodeURIComponent(id));q('#player-content').hidden=false;note(q('#player-status'),'');q('#player-name').textContent=player.name;q('#player-handle').textContent=player.username?'@'+player.username:'This player hasn’t chosen a username yet.';q('#player-avatar').replaceChildren(player.avatar_id?window.NexusPictures.photo(player.avatar_id,'Profile picture of '+player.name,'profile-photo'):el('span','feed-avatar',player.name.slice(0,1).toUpperCase()));q('#player-actions').replaceChildren();
   const relationship=player.relationship;q('#player-relationship').textContent=relationship==='friend'?'You are friends.':relationship==='incoming'?'This player sent you a friend request.':relationship==='outgoing'?'Your friend request is pending.':relationship==='self'?'This is your community profile.':'Connect to build your squad.';
   if(relationship==='self')link('Edit my profile','/account.html#username-section');
   else if(relationship==='friend'){link('Message ↗','/chats.html?friend='+player.request_id);action('Remove friend','remove',player)}
   else if(relationship==='incoming'){action('Accept request','accept',player);action('Decline','decline',player)}
   else if(relationship==='outgoing')action('Cancel request','cancel',player);
   else if(!player.my_username)link('Choose your username to add friends','/account.html#username-section');
   else if(player.username)action('Add friend','request',player);
   else note(q('#player-action-status'),'This player needs to choose a username before receiving friend requests.');
   const posts=q('#player-posts');posts.replaceChildren();for(const post of player.posts||[]){const card=el('article','feed-post'),time=el('time','feed-time',new Date(post.created_at).toLocaleDateString()),text=el('p','feed-body',post.content),open=el('a','auth-back','Open community post ↗');time.dateTime=post.created_at;open.href='/feed.html?post='+post.id;card.append(time,text);if(post.image_id)card.append(window.NexusPictures.photo(post.image_id,'Gaming picture shared by '+player.name));card.append(open);posts.append(card)}note(q('#player-posts-status'),posts.children.length?'Latest published posts.':'No published community posts yet.');
  }
  try{await load()}catch(e){note(q('#player-status'),e.message,true)}
 });
})();
