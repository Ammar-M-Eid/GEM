'use strict';

const images = '../media/';
const profiles = {
  Explorer: ['Discovery','Craft'],
  Facilitator: ['Family','Discovery'],
  'Experience Seeker': ['Icons','Family'],
  Hobbyist: ['Craft','History'],
  Recharger: ['Quiet','Discovery']
};
const experiences = {
  surprise: {title:'Make a surprising discovery', detail:'Unusual objects and overlooked details', style:'Explorer', interest:'Discovery'},
  daily: {title:'A window into daily life', detail:'See what ordinary objects can tell you', style:'Explorer', interest:'Discovery'},
  highlights: {title:'See the famous pieces', detail:'Start with standout monuments and collections', style:'Experience Seeker', interest:'Icons'},
  together: {title:'Solve a challenge together', detail:'Something to spot, discuss or try as a group', style:'Facilitator', interest:'Family'},
  craft: {title:'See how objects were made', detail:'Look closer at materials and techniques', style:'Hobbyist', interest:'Craft'},
  quiet: {title:'Take a quiet pause', detail:'Open spaces and time to look around', style:'Recharger', interest:'Quiet'}
};
const catalog = [
  {id:'atrium', name:'Grand Hall', area:'Arrival & monuments', group:'royal', mark:'◆', time:15, access:true, image:'gem-atrium.jpg', interests:['Icons','Family','History'], quest:'Spot a symbol of royal power and share what it might tell you.'},
  {id:'stair', name:'Grand Staircase', area:'Royal monuments', group:'royal', mark:'◆', time:25, access:false, image:'gem-staircase-arch.jpg', interests:['Icons','History'], quest:'Find two forms of royal imagery and compare their scale.'},
  {id:'daily', name:'Daily Life Trail', area:'Main Galleries · Daily life', group:'galleries', mark:'●', time:25, access:true, image:'gem-galleries.jpg', interests:['Discovery','Family','History'], quest:'Find an object from everyday life. What would you use in its place today?'},
  {id:'craft', name:'Craft & Materials Trail', area:'Main Galleries · Craft', group:'galleries', mark:'●', time:25, access:true, image:'gem-exhibition-hall.jpg', interests:['Craft','Discovery','History'], quest:'Pick an object and name one material you think its maker used.'},
  {id:'royal', name:'Royal Life Trail', area:'Main Galleries · Kingship', group:'royal', mark:'◆', time:30, access:true, image:'gem-staircase-statues.jpg', interests:['Icons','History','Craft'], quest:'Look for a repeated royal motif and tell your group where you saw it.'},
  {id:'plaza', name:'Obelisk Plaza', area:'Open air · Landmark', group:'rest', mark:'▲', time:15, access:true, image:'gem-obelisk-plaza.jpg', interests:['Quiet','Icons','Family'], quest:'Look at the monument from two positions. Find the angle you like best.'},
  {id:'hall', name:'Architecture Viewpoint', area:'Concourse · Quiet stop', group:'rest', mark:'▲', time:15, access:true, image:'gem-interior-statues.jpg', interests:['Quiet','Discovery','Craft'], quest:'Find a repeated shape in the museum architecture.'},
  {id:'stories', name:'Beliefs & Stories Trail', area:'Main Galleries · Beliefs', group:'galleries', mark:'●', time:25, access:true, image:'gem-galleries.jpg', interests:['History','Family','Discovery'], quest:'Choose an object and imagine the story a museum label might tell.'},
  ...extraVisitStops
];
const rewards = [
  {id:'gift', name:'Gift Shop offer', cost:40},
  {id:'ticket', name:'Return ticket offer', cost:70},
  {id:'trail', name:'Comeback trail offer', cost:90}
];
const stageNames = ['Plan visit','During Visit','Visit journal','Return visit'];
const modes = [['regular','Regular'],['solo','Solo quest'],['group','Group quest']];
const entry = new URLSearchParams(location.search);
const mapDemo=entry.get('navigation')==='demo';
const storageKey = mapDemo?'horus-map-demo-v1':'horus-visitor-v1';
const demoEmail = 'nour@example.com';
const main = document.querySelector('#main');
const dialog = document.querySelector('#dialog');
const status = document.querySelector('#announce');

function initialState() {
  return {
    stage:0, account:null, profile:'', picks:[], priority:'', interest:'', minutes:120, stepFree:false, must:'',
    plan:[], visited:[], quests:[], history:[], points:0, vouchers:[],
    mode:'regular', group:null, notice:'', crowd:false, lift:false,
    arrival:'gate2', position:'', previousPosition:'', navTarget:'', navExit:false, navAvoid:false, navAuto:false,navSample:false,navFree:false,freeReturn:0,walkedMinutes:null,
    duringVisit:null
  };
}

function readState() {
  try { return {...initialState(), ...JSON.parse(localStorage.getItem(storageKey))}; }
  catch { return initialState(); }
}
let state = readState();
if (state.account && 'code' in state.account) {
  const {name,email}=state.account;
  state.account={name,email};
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
}
if (mapDemo && !state.account) {
  state={...state,stage:1,account:{name:'Nour',email:demoEmail},profile:'Explorer',picks:['surprise'],
    stepFree:true,plan:['craft','hall','daily','stories'],position:'gate2'};
}
let storageAvailable = true;
let view = state.stage;
let editingEmail = false;
let mapLayer = 'campus';
let mapPoint = null;
let launchMessage = '';
if (entry.has('gate')) {
  launchMessage = state.plan.length ? 'Gate link opened. Your saved route is ready.' : 'Gate link opened. Create a route before starting.';
}
if (entry.has('join') && state.stage === 1) {
  state.mode = 'group';
  launchMessage = 'Friend invite opened. Enter the shared code to join the demo group.';
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { storageAvailable = false; }
}
function stop(id) { return catalog.find(item => item.id === id); }
function html(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
}
function score(item, interests) {
  return interests.reduce((total, interest, index) => total + (item.interests.includes(interest) ? 5 - Math.min(index,3) : 0), 0);
}
function recommend(items, budget, interests, required, excluded, limit) {
  const eligible = items.filter(item => (!state.stepFree || item.access) && !excluded.includes(item.id));
  const ordered = eligible.sort((a,b) => Number(b.id === required) - Number(a.id === required) || score(b,interests) - score(a,interests));
  const chosen = [];
  for (const item of ordered) {
    const duration = item.time + 5;
    if (duration > budget) continue;
    chosen.push(item.id);
    budget -= duration;
    if (chosen.length === limit) break;
  }
  return chosen;
}
function selectedExperiences() {
  return state.picks.map(id=>experiences[id]);
}
function pickInterests() {
  const first = experiences[state.priority] ?? experiences[state.picks[0]];
  const chosenSubjects=state.previsit?.answers?.subjects;
  if (chosenSubjects?.length) return chosenSubjects;
  return [...new Set([first?.interest,...selectedExperiences().map(item=>item.interest),state.interest,...(profiles[state.profile] ?? [])])].filter(Boolean);
}
function planWalk(origin,destination) {
  return gemWalk(origin,destination,{stepFree:state.stepFree}).minutes;
}
const interestLabels={
  Icons:'museum highlights', Family:'activities to enjoy together', History:'historical context',
  Discovery:'discovery', Craft:'materials and making', Quiet:'a slower pace'
};
function planReview() {
  let previous=state.arrival;
  let walking=0;
  let visiting=0;
  const interests=pickInterests();
  const items=state.plan.map((id,index)=>{
    const item=stop(id);
    const walk=planWalk(previous,id);
    const matched=interests.find(interest=>item.interests.includes(interest));
    const memberPriority=groupPreferences().filter(member=>selections(member.must).includes(id));
    const reason=selections(state.must).includes(id) ? 'Your must-see stop' : memberPriority.length ? `Group must-see · ${memberPriority.map(member=>html(member.name)).join(', ')}` : matched ? `Matches your interest in ${interestLabels[matched]}` : '';
    walking+=walk;
    const duration=visitDuration(item,state.previsit?.pace);
    visiting+=duration;
    previous=id;
    return `<li><span class="stop-index" aria-hidden="true">${index+1}</span><div><strong>${item.name}</strong><small>${walk} min walk · ${duration} min visit</small>${reason?`<small>${reason}</small>`:''}<small>${demoStopDescriptions[id]}</small></div></li>`;
  }).join('');
  const exit=state.previsit?.plans ? gemExitWalk(previous,{stepFree:state.stepFree}).minutes : 0;
  const total=walking+visiting+exit;
  return `<div class="plan-review-summary"><span><strong>${total} min total</strong><br><small>${walking} min between stops · ${visiting} min visiting${exit?` · ${exit} min to exit`:''}</small></span><span class="tag">${state.plan.length} stops</span></div>
    <p class="subtle">Starts at ${gemNodes[state.arrival].name} · ${state.stepFree?'Step-free preference on':'Standard routing'}</p>
    <ol class="route plan-review-list">${items}</ol>`;
}
function nextPlan() {
  const seen = state.history.flatMap(visit => visit.visited);
  const liked = [...new Set(state.history.flatMap(visit => visit.liked))];
  const rated = state.history.flatMap(visit=>Object.entries(visit.ratings ?? {})).filter(([,rating])=>rating >= 4).sort((a,b)=>b[1]-a[1]);
  const preferences = [...new Set([...liked.reverse().flatMap(id => stop(id).interests),...rated.flatMap(([id])=>stop(id).interests),...pickInterests()])].filter(Boolean);
  return recommend(catalog, state.minutes??Infinity, preferences, '', seen, 4);
}
function elapsed() {
  return (state.walkedMinutes??state.visited.length*5)+state.visited.reduce((total,id)=>total+visitDuration(stop(id),state.previsit?.pace),0);
}
function scheduleTime(ids,origin) {
  let total=0;
  for (const id of ids) {
    total+=planWalk(origin,id)+visitDuration(stop(id),state.previsit?.pace);
    origin=id;
  }
  return total+gemExitWalk(origin,{stepFree:state.stepFree}).minutes;
}
function currentStop() { return stop(state.plan.find(id => !state.visited.includes(id))); }
function chip(label, action, value='', pressed, className='ghost') {
  return `<button type="button" class="${className}" data-act="${action}" data-value="${value}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${label}</button>`;
}
function primary(label, action, value='') { return chip(label,action,value,undefined,'button'); }
function arrow(label) { return `${label} <span class="arrow" aria-hidden="true">→</span>`; }
function tag(item) { return `<span class="tag ${item.group}"><span class="mark" aria-hidden="true">${item.mark}</span>${item.area}</span>`; }
function picture(item, classes='') { return `<img class="${classes}" src="${images+item.image}" alt="" loading="lazy">`; }
function panel(content, classes='') { return `<section class="panel ${classes}">${content}</section>`; }
function banner(label, title, description, aside='') {
  return `<section class="split-hero"><div><p class="eyebrow">${label}</p><h1 tabindex="-1">${title}</h1><p>${description}</p></div>${aside}</section>`;
}
function list(ids) {
  if (!ids.length) return '<p class="muted">No stops match your current preferences.</p>';
  return `<ol class="route">${ids.map((id,index) => {
    const item = stop(id);
    return `<li><span class="stop-index" aria-hidden="true">${index+1}</span><div><strong>${item.name}</strong><small>${item.time+5} min incl. walking · ${state.visited.includes(id) && view === 1 ? 'Visited' : item.area}</small></div></li>`;
  }).join('')}</ol>`;
}
function companion(message) {
  return panel(`<img src="${images}horus-falcon-companion.png" alt=""><div><strong>Horus companion</strong><p>${message}</p></div>`,'falcon');
}
function intro() {
  return `<section class="story-cover"><img class="story-cover-image" src="${images}gem-facade.jpg" alt="" fetchpriority="high"><div class="story-cover-copy"><p class="eyebrow">Grand Egyptian Museum · Giza</p><h1 tabindex="-1">The museum,<br><em>at your pace.</em></h1><p>Tell Heru what interests you. Your visit starts with the places and stories you’re most curious about.</p><div class="row"><a class="button" href="#visit-email">${arrow('Plan my visit')}</a>${chip('Explore the museum map','walk-open-discovery')}</div></div><div class="story-cover-guide"><img src="${images}guide-falcon.webp" alt=""><span>Heru<br><small>Your museum guide</small></span></div></section>`;
}
function emailEntry() {
  if (state.account?.email && !editingEmail) {
    const greeting=state.account.name ? `Welcome, ${html(state.account.name)}.` : 'Welcome to Horus.';
    return `<div class="section-head"><h2 id="visit-email" tabindex="-1">Make it your visit</h2><span class="tag">Email saved</span></div><div class="row between"><p class="subtle">${greeting} Choose the experiences you’d enjoy.</p><button type="button" class="text-btn" data-act="edit-email">Change email</button></div>`;
  }
  return `<div class="section-head"><h2 id="visit-email" tabindex="-1">${editingEmail ? 'Change your email' : 'Add your email'}</h2></div>
  <form id="email-form" class="stack">
    <label>Email address<input type="email" name="email" maxlength="254" autocomplete="email" inputmode="email" value="${editingEmail ? html(state.account?.email) : ''}" required placeholder="you@example.com" aria-describedby="email-note"></label>
    <div class="row"><button class="button">${editingEmail ? 'Save email' : 'Continue'}</button>${editingEmail ? chip('Cancel','cancel-email') : chip('Use demo email','sample')}</div>
    <p id="email-note" class="subtle">This demo saves your email and visit plan in this browser.</p>
  </form>`;
}
function before() {
  const hasEmail=Boolean(state.account?.email);
  const draft=state.previsit;
  const planning=hasEmail&&(draft?.editing||(!draft?.plans&&!state.plan.length));
  if (!hasEmail) return `${intro()}<div class="layout"><div class="stack">${panel(emailEntry())}</div><aside class="stack">${companion('Explore the discovery map whenever you like. When you’re ready, I’ll help build your visit.')}</aside></div>`;
  if (planning && editingEmail) return `${banner('Before the visit','Set up your visit.','Use your email to keep your plan in this browser.')}${panel(emailEntry(),'story-account')}`;
  if (planning) return `<span id="visit-email"></span>${previsitScreen()}`;
  const route=panel(`<div class="section-head"><h2 id="visit-itinerary" tabindex="-1">Your itinerary</h2><span class="tag">${visitTimeLabel()}</span></div>
    ${draft?.plans?previsitReview():chip('Build a new plan','pre-edit')}
    ${state.plan.length?`${planReview()}<div class="story-next"><div><strong>Next, take your plan with you</strong><p class="subtle">Your Passport holds the plan and opens the visit when you’re ready.</p></div>${primary(arrow('Open Journey Passport'),'dv-passport')}</div><div class="row">${chip('Activate at gate','activate')}<a class="ghost" href="#walk-title">Preview navigation</a>${chip('Campus map','walk-campus')}${chip('See stops on discovery map','walk-open-discovery')}</div>`:''}`,'stack');
  return `${banner('Before the visit','Make GEM yours.','Your route is ready. Take a look at the stops and adjust anything before you arrive.')}
    <div class="layout"><div class="stack">${route}${panel(emailEntry())}</div><aside class="stack">${state.plan.length?walkPanel()+mapPanel():companion('Edit your answers to try a longer visit or a different priority.')}</aside></div>`;
}
function map() {
  const layer = siteMaps[mapLayer];
  const selected = mapPoint ?? (mapLayer === 'campus' ? campusAnchor[currentStop()?.id] ?? '1' : mapLayer === 'gates' ? '2' : 'A');
  const [,name,,,description] = layer.points.find(([id])=>id===selected);
  return `<fieldset><legend class="sr">Map layer</legend><div class="row map-tabs">${Object.entries(siteMaps).map(([id,item])=>
    chip(item.label,'map-layer',id,mapLayer===id,'chip')
  ).join('')}</div></fieldset>
  <div class="site-map" style="aspect-ratio:${layer.width}/${layer.height}">
    <img src="${images+layer.image}" alt="${layer.alt}">
    ${layer.points.filter(([,,x])=>x!==null).map(([id,label,x,y])=>
      `<button class="map-pin" data-act="map-pin" data-value="${id}" aria-label="${label}" aria-pressed="${id===selected}" style="left:${x/layer.width*100}%;top:${y/layer.height*100}%"><span aria-hidden="true">${id}</span></button>`
    ).join('')}
  </div>
  <label class="map-select">Find a ${mapLayer==='campus'?'landmark':mapLayer==='gates'?'gate or pickup point':'marked exit'}<select data-map-point>${layer.points.map(([id,label])=>`<option value="${id}" ${id===selected?'selected':''}>${label}</option>`).join('')}</select></label>
  <p class="map-info"><strong>${name}</strong><span>${description}</span></p>
  <small class="subtle">GEM Layout + Access · p. ${layer.page}${mapLayer==='exits'?' · Letters added for reference.':''}</small>`;
}
function mapPanel(forRoute=false) {
  return panel(`<h2 id="route-map" tabindex="-1">GEM site map</h2>${map()}
  ${forRoute ? `<hr class="divider"><h3>Visit order</h3><p class="subtle">Indoor stop locations and walking paths are illustrative. Follow museum signage.</p>${list(state.plan)}` : ''}`,'stack');
}
function groupPanel() {
  if (state.mode !== 'group') return '';
  if (state.group) return panel(`<h3>${state.group.kind === 'friends' ? 'Friends group' : 'Community group preview'}</h3><p>${html(state.group.detail)}</p><p class="subtle">Sample group on this device. This preview uses local quest progress.</p>${chip('Leave group','leave')}`);
  return panel(`<h3>Explore together</h3><div class="row">${chip('Create friends code','group-create')}${chip('Find community group','community')}</div><form id="join-form" class="row"><label>Shared friends code<input name="code" value="${html(entry.get('join')?.slice(0,8))}" maxlength="8" pattern="[A-Za-z0-9]{4,8}" required placeholder="e.g. GEM426"></label><button class="ghost">Join group</button></form>`,'stack');
}
function currentPanel() {
  const item = currentStop();
  if (!item) return panel('<h2>Route complete</h2><p>Your visited stops and quest progress are ready for the journal.</p>');
  const anchor = siteMaps.campus.points.find(([id])=>id===campusAnchor[item.id])[1];
  return panel(`${picture(item)}<div>${tag(item)}<h2>${item.name}</h2><p class="subtle">Campus landmark · <strong>${anchor}</strong>. Follow on-site signs for this stop.</p><div class="row">${primary('Mark as visited','visit',item.id)}</div></div>`,'current');
}
function questPanel() {
  const item = stop(state.visited.at(-1)) || currentStop();
  if (state.mode === 'regular' || !item) return '';
  const done = state.quests.includes(item.id);
  return panel(`<p class="eyebrow">${state.mode === 'group' ? 'Group' : 'Solo'} quest · ${item.name}</p><h3>Look a little closer</h3><p>${item.quest}</p><div class="row">${done ? '<span class="tag">Quest complete · +15 points</span>' :
    state.visited.includes(item.id) && (state.mode !== 'group' || state.group) ? primary('Complete quest · +15 points','quest',item.id) :
    '<span class="subtle">Mark the stop visited and join a group if using group mode.</span>'}</div>`,'stack');
}
function signals() {
  return panel(`<details${state.crowd || state.lift ? ' open' : ''}><summary>Future preview · venue signals</summary><p class="subtle">Simulate a busy gallery zone or an unavailable lift. Try replacing the next stop using these sample signals.</p><div class="row" style="margin-top:9px">${chip('Main Galleries busy','signal','crowd',state.crowd)}${chip('Lift unavailable','signal','lift',state.lift)}${chip('Apply sample signals','adapt','signals')}</div></details>`,'action-panel');
}
function itineraryDuring() {
  if (state.navFree) return `${banner('During the visit','Explore GEM freely.','Pick any mapped destination. Your original itinerary stays available.')}
    <div class="layout live-layout"><div class="stack visit-tools">${panel(`<h2>Explore at your pace</h2><p>Choose a destination on the discovery map, or confirm a checkpoint to update your position.</p><div class="row">${chip('Open discovery map','walk-open-discovery')}${chip(state.plan.length?'Back to my itinerary':'Back to planning','walk-resume')}${state.freeReturn===1?chip('Journey Passport','dv-passport'):''}</div>`,'stack')}${visitStopTools()}${companion('I can guide you to any mapped stop you select.')}</div><aside class="stack">${walkPanel()}</aside></div>`;
  const completed = state.visited.length;
  const label = `${completed}/${state.plan.length} stops · ${state.quests.length} quests`;
  return `${banner('During the visit','Follow your trail.',`${state.minutes===null?'No fixed end time':`${Math.max(0,state.minutes-elapsed())} minutes left in your plan`} · ${state.stepFree ? 'Step-free preference on' : 'Standard access preference'}`,`<span class="tag">${label}</span>`)}
  <div class="layout live-layout"><div class="stack visit-tools">
  ${panel(`${mapDemo?'':`<div class="row">${chip('Switch experience','dv-mode','')}${chip('Journey Passport','dv-passport')}</div>`}<fieldset><legend class="label">Navigation mode</legend><div class="row">${modes.map(([id,name]) => chip(name,'mode',id,state.mode===id)).join('')}</div></fieldset>`,'stack action-panel')}
  ${groupPanel()}${currentPanel()}${visitStopTools()}${questPanel()}
  ${companion(state.notice || 'If your energy changes, I can suggest a different next stop within your time and access preferences.')}
  ${currentStop() ? panel(`<div class="row">${chip('Feeling bored?','adapt','bored')}${chip('Need a quiet break','adapt','quiet')}<a class="ghost" href="#walk-title">Open navigation map</a></div>`,'action-panel') : ''}
  ${signals()}
  ${panel(`<div class="row between"><span class="subtle">${completed || visitCompletions().length ? 'Finish when you’re ready.' : 'Visit a stop or complete a challenge to unlock your journal.'}</span><button class="button" data-act="finish" ${completed || visitCompletions().length ? '' : 'disabled'}>${arrow('Finish visit')}</button></div>`,'action-panel')}
  </div><aside class="stack">
  ${walkPanel()}
  <details class="panel"><summary>GEM source maps and visit order</summary>${mapPanel(true)}</details>
  </aside></div>`;
}
function journal() {
  const visit = state.history.at(-1);
  const earlier = state.history.slice(0,-1);
  const earned = visit.visited.length * 10 + visit.quests.length * 15 + visitChallengePoints(visit.activities??[]) + 25;
  return `${banner('After the visit','Take the visit with you.',`Visit ${state.history.length} · ${earned} points earned this visit`,`<span class="tag">${state.points} points available</span>`)}
  <div class="layout"><div class="stack">
  ${panel(`<h2>Your visit journal</h2><div class="summary-cards"><div class="stat"><b>${visit.visited.length}</b>Visited</div><div class="stat"><b>${visit.quests.length+(visit.activities?.length??0)}</b>Challenges</div><div class="stat"><b>${visit.liked.length}</b>Favorites</div></div>
  <div>${visit.visited.map(id=>`<div class="history-stop"><div><strong>${stop(id).name}</strong><div class="subtle">${stop(id).area}</div></div>${chip(visit.liked.includes(id)?'Liked':'Like','like',id,visit.liked.includes(id))}<label class="sr" for="rate-${id}">Rate ${stop(id).name}</label><select id="rate-${id}" class="stop-rating" data-rate="${id}"><option value="">Rate stop</option>${[5,4,3,2,1].map(rating=>`<option value="${rating}" ${visit.ratings?.[id]===rating?'selected':''}>${rating} / 5</option>`).join('')}</select></div>`).join('')}</div>`,'stack')}
  ${visit.activities?.length?visitProgressPanel(visit.activities):''}
  ${panel(`<h2>How was the visit?</h2><form class="stack" id="feedback-form"><label>What would you like to rate?<select name="topic">${['Overall visit','Navigation','Exhibitions','Quests'].map(topic=>`<option ${visit.feedback?.topic===topic?'selected':''}>${topic}</option>`).join('')}</select></label><label>Rating<select name="rating" aria-label="Rating" required><option value="">Choose a rating</option>${[5,4,3,2,1].map(rating=>`<option value="${rating}" ${visit.feedback?.rating===rating?'selected':''}>${rating} / 5</option>`).join('')}</select></label><label>Comments (optional)<textarea name="comments" rows="2" maxlength="300">${html(visit.feedback?.comments)}</textarea></label><div class="row"><button class="ghost">Save feedback</button>${visit.feedback ? '<span class="tag">Feedback saved</span>' : ''}</div></form>`)}
  ${earlier.length ? panel(`<h2>Previous visits</h2><ol class="route">${earlier.map((past,index)=>`<li><span class="stop-index">${index+1}</span><div><strong>Visit ${index+1}</strong><small>${[...past.visited.map(id=>stop(id).name),`${past.quests.length+(past.activities?.length??0)} challenges`].join(' · ')}</small></div></li>`).join('')}</ol>`) : ''}
  </div><aside class="stack">
  ${panel(`<p class="eyebrow">Horus rewards</p><h2>${state.points} points</h2><p class="subtle">Demo offers and sample voucher codes.</p><div>${rewards.map(item=>{
    const voucher = state.vouchers.find(value=>value.id===item.id);
    return `<div class="reward"><div><strong>${item.name}</strong><div class="subtle">${voucher ? html(voucher.code) : item.cost+' points'}</div></div>${voucher ? '<span class="tag">Claimed</span>' : `<button type="button" class="ghost" data-act="redeem" data-value="${item.id}" ${state.points < item.cost ? 'disabled' : ''}>Claim<span class="sr"> ${item.name}</span></button>`}</div>`;
  }).join('')}</div>`)}
  ${panel(`<h2>Your Egyptian Twin</h2><p class="muted">Make a portrait keepsake from your visit.</p><div class="row">${state.profile?chip('Egyptian Twin quiz','twin-open'):''}${chip('Journey Passport','dv-passport')}<a class="text-btn" href="#walk-title">Find the way out</a></div>`,'stack')}
  ${walkPanel()}
  ${panel(`<h2>Come back curious</h2><p class="muted">Your favorites help Horus find related stops you haven’t seen.</p>${primary(arrow('Preview next visit'),'next')}`,'stack')}
  </aside></div>`;
}
function returning() {
  const ids = nextPlan();
  const favorites = [...new Set(state.history.flatMap(visit=>visit.liked))].map(id=>stop(id).name);
  return `${banner('Return visit',`A new trail for ${state.account?.name ? html(state.account.name) : 'you'}.`,favorites.length ? `Inspired by your favorites, including ${html(favorites.at(-1))}.` : 'Inspired by your saved visit preferences.',`<span class="tag">Visit ${state.history.length+1} preview</span>`)}
  <div class="layout"><div class="stack">
  ${panel(`<h2>Still to discover</h2>${ids.length ? list(ids) : '<p class="muted">You’ve explored every matching stop in this demo. Your journal is still available.</p>'}<div class="row">${ids.length ? primary(arrow('Activate return route'),'return-start') : ''}${chip('Back to journal','journal')}</div>`,'stack')}
  </div><aside class="stack">${ids.length ? panel(`${picture(stop(ids[0]))}<div class="inside"><p class="eyebrow">Recommended first stop</p><h2>${stop(ids[0]).name}</h2>${tag(stop(ids[0]))}</div>`,'photo-card') : ''}${companion('I skip places you have marked visited and prioritize themes from your favorites and profile.')}</aside></div>`;
}
function render(focus) {
  const journey = `<nav class="journey" aria-label="Visit stages">${stageNames.map((name,index)=>
    `<button type="button" data-act="stage" data-value="${index}" ${view===index?'aria-current="step"':''} ${index!==state.stage && !(state.stage>=2 && index===2) ? 'disabled' : ''}><span aria-hidden="true">0${index+1}</span>${name}</button>`
  ).join('')}</nav>`;
  main.innerHTML = journey + (launchMessage ? `<p class="notice" style="margin-bottom:12px">${launchMessage}</p>` : '') +
    (!storageAvailable ? '<p class="notice">This browser is blocking storage. Keep this tab open to retain your visit.</p>' : '') + [before,renderDuringVisit,journal,returning,journeyPassport][view]();
  installMapPan();
  if (!main.querySelector('[data-walk-map]')) announceDiscoveryPosition();
  applyVisitText();
  companionContent();
  if (focus === 'top') {
    main.querySelector('h1')?.focus({preventScroll:true});
    window.scrollTo(0,0);
  } else if (typeof focus === 'string') {
    main.querySelector(focus)?.focus({preventScroll:true});
  }
}
function changeStage(stage) {
  editingEmail = false;
  state.stage = stage;
  view = stage;
  mapLayer = 'campus';
  mapPoint = null;
  navResetView();
  launchMessage = '';
  save();
  render('top');
}
function adapt(reason) {
  cancelWalkMotion();
  const item = currentStop();
  if (!item) return;
  if (reason === 'signals' && !state.crowd && !state.lift) {
    state.notice = 'Turn on a sample venue signal to try a route change.';
    return;
  }
  const interest = reason === 'quiet' ? 'Quiet' : reason === 'bored' ? 'Discovery' : state.interest;
  const priorities=[...selections(state.must),...groupPreferences().flatMap(member=>selections(member.must))];
  if (priorities.includes(item.id)) {
    state.notice=`${item.name} stays on your itinerary because it’s a must-see. You can take a detour in the discovery map.`;
    return;
  }
  const remaining=state.plan.filter(id=>id!==item.id&&!state.visited.includes(id));
  const budget=state.minutes===null?Infinity:state.minutes-elapsed();
  const candidates = reason === 'signals' ? catalog.filter(candidate=>
    (!state.crowd || !candidate.area.startsWith('Main Galleries')) && (!state.lift || candidate.id !== 'royal')
  ) : catalog;
  const excluded=new Set([...state.plan,...state.history.flatMap(visit=>visit.visited),...(state.previsit?.excluded??[])]);
  const replacement=candidates.filter(candidate=>(!state.stepFree||candidate.access)&&!excluded.has(candidate.id))
    .sort((a,b)=>score(b,[interest])-score(a,[interest]))
    .find(candidate=>scheduleTime([candidate.id,...remaining],state.position||state.arrival)<=budget)?.id;
  if (!replacement) {
    state.notice = 'There’s no unused stop that fits your remaining time and preferences. Your current route is still available.';
    return;
  }
  state.plan = state.plan.map(id=>id===item.id ? replacement : id);
  mapLayer = 'campus';
  mapPoint = null;
  state.notice = `${stop(replacement).name} replaces ${item.name}.${reason==='signals' ? ' Based on sample venue signals.' : ''}`;
}
function startReturn() {
  const route = nextPlan();
  if (!route.length) return;
  Object.assign(state,{plan:route,visited:[],quests:[],group:null,mode:'regular',notice:'',crowd:false,lift:false,position:state.arrival,previousPosition:'',navTarget:'',navExit:false,navAvoid:false,navFree:false,walkedMinutes:0,duringVisit:null,addedStop:''});
  changeStage(1);
}
function showDialog(title, detail, confirmAction, confirmLabel) {
  dialog.innerHTML = `<h2 id="dialog-title">${title}</h2><p>${detail}</p><div class="row">${primary(confirmLabel,confirmAction)}<form method="dialog"><button class="ghost" autofocus>Cancel</button></form></div>`;
  dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.showModal();
}
function finishVisit() {
  if (state.stage !== 1 || !state.visited.length && !visitCompletions().length) return;
  state.points += 25;
  state.navExit=true;
  state.navTarget='';
  state.history.push({visited:[...state.visited],quests:[...state.quests],activities:visitCompletions(),liked:[],ratings:{},feedback:null});
  changeStage(2);
}
function redeem(id) {
  const item = rewards.find(reward=>reward.id===id);
  if (!item || state.points < item.cost || state.vouchers.some(voucher=>voucher.id===id)) return;
  state.points -= item.cost;
  state.vouchers.push({id,code:`HORUS-${id.toUpperCase()}-DEMO`});
  status.textContent = `${item.name} claimed.`;
}
function continueWithEmail(email, name=state.account?.name) {
  state.account = {email,name};
  status.textContent = 'Email saved for this visit.';
  editingEmail = false;
  launchMessage = '';
  save();
  const firstEntry=Boolean(main.querySelector('#email-form'));
  render(firstEntry?'#visit-question':'#visit-email');
  if (firstEntry) main.querySelector('.visit-wizard')?.scrollIntoView({block:'start'});
}
function newGroup(kind, detail) {
  state.group = {kind,detail};
}
function renderAction(button) {
  const {act,value} = button.dataset;
  let nextFocus = `[data-act="${act}"][data-value="${value}"]`;
  switch (act) {
    case 'edit-email':
      editingEmail = true;
      render('#email-form input');
      return;
    case 'cancel-email':
      editingEmail = false;
      render('[data-act="edit-email"]');
      return;
    case 'sample': continueWithEmail(demoEmail,'Nour'); return;
    case 'stage':
      if (view!==Number(value)) navResetView();
      view = Number(value); render('top'); return;
    case 'map-layer':
      mapLayer = value;
      mapPoint = null;
      render(nextFocus);
      return;
    case 'map-pin':
      mapPoint = value;
      status.textContent = siteMaps[mapLayer].points.find(([id])=>id===value)[1];
      render(nextFocus);
      return;
    case 'reset': showDialog('Reset the demo?', 'This clears your local visit history, preferences and rewards.', 'reset-confirm','Reset my demo'); return;
    case 'reset-confirm': dialog.close(); state = initialState(); changeStage(0); return;
    case 'activate':
      if (state.account?.email && state.plan.length) {
        state.position=state.position||state.arrival;
        state.previousPosition='';
        state.navExit=false;
        state.navFree=false;
        state.walkedMinutes=0;
        state.navTarget='';
        changeStage(1);
      }
      return;
    case 'mode': state.mode=value; break;
    case 'group-create':
      newGroup('friends',`Shared code ${Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'X')}`);
      nextFocus = '[data-act="leave"]';
      break;
    case 'community':
      newGroup('community','Sample squad · 3 explorers');
      nextFocus = '[data-act="leave"]';
      break;
    case 'leave': state.group=null; nextFocus='[data-act="group-create"]'; break;
    case 'visit':
      if (currentStop()?.id !== value) return;
      const walked=planWalk(state.position||state.arrival,value);
      state.walkedMinutes=(state.walkedMinutes??state.visited.length*5)+(Number.isFinite(walked)?walked:0);
      state.visited.push(value);
      state.position=value;
      state.previousPosition='';
      state.navTarget='';
      navResetView();
      state.points += 10;
      status.textContent = `${stop(value).name} marked visited. 10 points earned.`;
      nextFocus = state.mode !== 'regular' ? '[data-act="quest"], [data-act="finish"]' : '[data-act="visit"], [data-act="finish"]';
      break;
    case 'quest':
      if (state.mode==='regular' || (state.mode==='group' && !state.group) || !state.visited.includes(value) || state.quests.includes(value)) return;
      state.quests.push(value);
      state.points += 15;
      status.textContent = 'Quest completed. 15 points earned.';
      nextFocus = '[data-act="visit"], [data-act="finish"]';
      break;
    case 'signal': state[value]=!state[value]; break;
    case 'adapt': adapt(value); status.textContent=state.notice; break;
    case 'finish': showDialog('Finish this visit?', 'Your visited stops, quests and points will appear in the visit journal.', 'finish-confirm','Save visit'); return;
    case 'finish-confirm': dialog.close(); finishVisit(); return;
    case 'like': {
      const visit = state.history.at(-1);
      visit.liked = visit.liked.includes(value) ? visit.liked.filter(id=>id!==value) : [...visit.liked,value];
      break;
    }
    case 'redeem': redeem(value); nextFocus = '[data-act="next"]'; break;
    case 'next': changeStage(3); return;
    case 'journal': view=2; render('top'); return;
    case 'return-start': startReturn(); return;
    default: return;
  }
  save();
  render(nextFocus);
  if (act === 'adapt') main.querySelector('.falcon')?.scrollIntoView({block:'nearest'});
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-act]');
  if (button) {
    const {act,value}=button.dataset;
    if (act.startsWith('walk-')) walkAction(act,value);
    else if (act.startsWith('story-')) storyAction(act,value);
    else if (act.startsWith('dv-')) duringVisitAction(act,value);
    else if (act.startsWith('pre-group-')) preGroupAction(act,value);
    else if (act.startsWith('pre-')) previsitAction(act,value);
    else if (/^(falcon|twin|ar)-/.test(act)) guideAction(act,value);
    else renderAction(button);
  }
  const jump = event.target.closest('a[href="#visit-email"], a[href="#route-map"], a[href="#walk-title"]');
  if (jump) {
    event.preventDefault();
    const destination = main.querySelector(jump.hash);
    destination?.focus({preventScroll:true});
    destination?.scrollIntoView({block:'start'});
  }
});
main.addEventListener('input',event=>{
  if (event.target.id==='visit-minutes') setVisitMinutes(event.target);
});
main.addEventListener('change', event => {
  const input = event.target;
  if (input.dataset.walkSetting) {
    const key=input.dataset.walkSetting;
    state[key]=input.value;
    if (key==='position') state.previousPosition='';
    if (key==='navTarget') { state.navExit=false; if (state.navFree && !input.value) state.navTarget=''; }
    navResetView();
    save();
    render(`[data-walk-setting="${key}"]`);
    main.querySelector('.walk-settings')?.setAttribute('open','');
    return;
  }
  if (input.hasAttribute('data-map-point')) {
    mapPoint = input.value;
    render('[data-map-point]');
    return;
  }
  if (input.dataset.rate) {
    const visit = state.history.at(-1);
    visit.ratings ??= {};
    if (input.value) visit.ratings[input.dataset.rate] = Number(input.value);
    else delete visit.ratings[input.dataset.rate];
    save();
    status.textContent = 'Stop rating saved.';
    return;
  }
});
main.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id==='dv-join') { joinVisitSession(data.get('code'));return; }
  if (form.id==='email-form') {
    if (form.reportValidity()) continueWithEmail(data.get('email').trim());
    return;
  }
  if (form.id==='join-form') {
    newGroup('friends',`Joined demo group ${data.get('code').toUpperCase()}`);
    save();
    render('[data-act="leave"]');
  }
  if (form.id==='feedback-form') {
    const visit = state.history.at(-1);
    visit.feedback = {topic:data.get('topic'),rating:Number(data.get('rating')),comments:data.get('comments').trim()};
    status.textContent = 'Feedback saved.';
    save();
    render('#feedback-form button');
  }
});
setupGuide();
setupPrevisitForms();
setupOccupancyFeed();
if (state.stage===0 && state.previsit?.plans?.best?.exit===undefined && state.previsit?.plans && !state.previsit.editing) { generatePrevisit();save(); }
if (pendingVisitCheckpoint) view=4;
render();
openInvitedGroup();
if (mapDemo && view===1) jumpToWalk();
