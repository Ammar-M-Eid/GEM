'use strict';

const images = '../media/';
const profiles = {
  Explorer: ['Discovery','Craft'],
  Facilitator: ['Family','Discovery'],
  'Experience Seeker': ['Icons','Family'],
  'Professional / Hobbyist': ['Craft','History'],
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
  {id:'atrium', name:'Grand Hall', area:'Arrival & monuments', group:'royal', mark:'◆', time:10, access:true, image:'gem-atrium.jpg', interests:['Icons','Family','History'], quest:'Spot a symbol of royal power and share what it might tell you.'},
  {id:'stair', name:'Grand Staircase', area:'Royal monuments', group:'royal', mark:'◆', time:25, access:false, image:'gem-staircase-arch.jpg', interests:['Icons','History'], quest:'Find two forms of royal imagery and compare their scale.'},
  {id:'daily', name:'Daily Life Trail', area:'Main Galleries · Daily life', group:'galleries', mark:'●', time:25, access:true, image:'gem-galleries.jpg', interests:['Discovery','Family','History'], quest:'Find an object from everyday life. What would you use in its place today?'},
  {id:'craft', name:'Craft & Materials Trail', area:'Main Galleries · Craft', group:'galleries', mark:'●', time:25, access:true, image:'gem-exhibition-hall.jpg', interests:['Craft','Discovery','History'], quest:'Pick an object and name one material you think its maker used.'},
  {id:'royal', name:'Royal Life Trail', area:'Main Galleries · Kingship', group:'royal', mark:'◆', time:30, access:true, image:'gem-staircase-statues.jpg', interests:['Icons','History','Craft'], quest:'Look for a repeated royal motif and tell your group where you saw it.'},
  {id:'plaza', name:'Obelisk Plaza', area:'Open air · Rest break', group:'rest', mark:'▲', time:10, access:true, image:'gem-obelisk-plaza.jpg', interests:['Quiet','Icons','Family'], quest:'Look at the monument from two positions. Find the angle you like best.'},
  {id:'hall', name:'Architecture Viewpoint', area:'Concourse · Quiet stop', group:'rest', mark:'▲', time:15, access:true, image:'gem-interior-statues.jpg', interests:['Quiet','Discovery','Craft'], quest:'Find a repeated shape in the museum architecture.'},
  {id:'stories', name:'Beliefs & Stories Trail', area:'Main Galleries · Beliefs', group:'galleries', mark:'●', time:25, access:true, image:'gem-galleries.jpg', interests:['History','Family','Discovery'], quest:'Choose an object and imagine the story a museum label might tell.'},
  ...extraVisitStops
];
const rewards = [
  {id:'gift', name:'Gift Shop offer', cost:40},
  {id:'ticket', name:'Return ticket offer', cost:70},
  {id:'trail', name:'Comeback trail offer', cost:90}
];
const stageNames = ['Plan visit','During visit','Visit summary'];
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
    theme:'light', twinRewarded:false, restBreak:false,
    plan:[], visited:[], quests:[], questProofs:{}, history:[], points:0, vouchers:[],
    mode:'regular', group:null, notice:'', crowd:false, lift:false,
    arrival:'gate2', position:'', previousPosition:'', navTarget:'', navExit:false, navAvoid:false, navAuto:false,navSample:false,navFree:false,freeReturn:0,walkedMinutes:null,
    duringVisit:null, closedLifts:[], queueDelay:0, visitDemo:null, completedVisit:null, heruTwinOpen:false, twinRole:'', voiceGuidance:false
  };
}

function readState() {
  try {
    const saved={...initialState(),...JSON.parse(localStorage.getItem(storageKey))};
    delete saved.language;
    saved.questProofs??={};
    saved.closedLifts=Array.isArray(saved.closedLifts)?saved.closedLifts:[];
    saved.completedVisit??=null;
    saved.visitDemo??=null;
    saved.quests=(Array.isArray(saved.quests)?saved.quests:[]).filter(id=>['demo-checkpoint-answer-and-evidence','demo-checkpoint-map-question'].includes(saved.questProofs[id]?.method));
    return saved;
  }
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
let mapSheet = 'campus';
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
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageAvailable=true;
    return true;
  } catch {
    storageAvailable=false;
    return false;
  }
}
function stop(id) { return catalog.find(item => item.id === id); }
function html(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
}
function applyShellPreferences() {
  state.theme=state.theme==='dark'?'dark':'light';
  document.documentElement.dataset.theme=state.theme;
  document.documentElement.lang='en';
  document.documentElement.dir='ltr';
  const navCopy={plan:'Plan',map:'Map',passport:'Passport'};
  for (const button of document.querySelectorAll('.quick-nav [data-act="quick-nav"]')) {
    const value=button.dataset.value;
    const label=navCopy[value]??value;
    const span=button.querySelector('span');
    if (span) span.textContent=label;
    button.setAttribute('aria-label',label);
    if (value==='plan'&&view===0||value==='map'&&view===1||value==='passport'&&view===4) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  const themeButton=document.querySelector('[data-act="toggle-theme"]');
  if (themeButton) {
    themeButton.setAttribute('aria-pressed',String(state.theme==='dark'));
    themeButton.setAttribute('aria-label',state.theme==='dark'?'Switch to light theme':'Switch to dark theme');
    const label=themeButton.querySelector('span');
    if (label) label.textContent='Theme';
  }
  const heruToggle=document.querySelector('#falcon-toggle');
  heruToggle?.setAttribute('aria-label','Ask Horus');
  if (heruToggle) {
    const mood=state.completedVisit?'happy':state.visitDemo?.events?.liftClosure&&!state.visitDemo?.events?.queueDelay?'concern':view===0&&state.plan.length?'ready':heruMood;
    heruToggle.innerHTML=`${heruMascotSvg(mood)}<span data-heru-label>Ask Horus</span>`;
  }
  const navigation=document.querySelector('.quick-nav');
  if (navigation) navigation.setAttribute('aria-label','Visit navigation');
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
  return gemWalk(origin,destination,{stepFree:state.stepFree,closedLifts:state.closedLifts??[]}).minutes;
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
    const guests=state.previsit?.answers.party==='solo'?[]:groupPreferences();
    const memberPriority=guests.filter(member=>selections(member.must).includes(id));
    const shared=guests.length?previsitSubjects.filter(([tag])=>
      [selections(state.previsit?.answers.subjects),...guests.map(guest=>guest.subjects)]
        .filter(subjects=>subjects.includes(tag)).length>=2&&item.interests.includes(tag)):[];
    const collaboration=`${shared.length?`<small>Shared interests · ${shared.map(([,label])=>html(label)).join(', ')}</small>`:''}${memberPriority.length?`<small>Must-see for ${memberPriority.map(member=>html(member.name)).join(', ')}</small>`:''}`;
    const order=state.stage===0?`<div class="row plan-order">${index>0?chip(`Move <span class="sr">${html(item.name)} </span>up`,'pre-move',id+':-1'):''}${index<state.plan.length-1?chip(`Move <span class="sr">${html(item.name)} </span>down`,'pre-move',id+':1'):''}</div>`:'';
    const isMust=selections(state.must).includes(id);
    const isBreak=Boolean(state.restBreak&&id==='plaza');
    const badge=isMust?'<span class="timeline-badge is-must">Must-see</span>':isBreak?'<span class="timeline-badge is-break">Rest break</span>':'<span class="timeline-badge">Optional</span>';
    const reason=isMust ? 'Protected must-see stop' : isBreak ? 'Saved time for a pause' : matched ? `Matches your interest in ${interestLabels[matched]}` : '';
    walking+=walk;
    const duration=visitDuration(item,state.previsit?.pace);
    visiting+=duration;
    previous=id;
    return `<li><span class="stop-index" aria-hidden="true">${index+1}</span><div><strong>${item.name}</strong><div class="timeline-badges">${badge}</div><small>${walk} min walk · ${duration} min visit</small>${reason?`<small>${reason}</small>`:''}<small>${demoStopDescriptions[id]}</small>${collaboration}${order}</div></li>`;
  }).join('');
  const exit=state.previsit?.plans ? gemExitWalk(previous,{stepFree:state.stepFree,closedLifts:state.closedLifts??[]}).minutes : 0;
  const total=walking+visiting+exit;
  return `<div class="plan-review-summary"><span><strong>${total} min total</strong><br><small>${walking} min between stops · ${visiting} min visiting${exit?` · ${exit} min to exit`:''}</small></span><span class="tag">${state.plan.length} stops</span></div>
    <p class="subtle">Starts at ${gemNodes[state.arrival].name} · ${state.stepFree?'Step-free preference on':'Standard routing'}</p>
    ${state.minutes!==null&&total>state.minutes?`<p class="notice">This order is ${total-state.minutes} min over your time budget.</p>`:''}<ol class="route plan-review-list">${items}</ol>`;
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
  return total+gemExitWalk(origin,{stepFree:state.stepFree,closedLifts:state.closedLifts??[]}).minutes;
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
function companion(message, mood=heruMood, extra='') {
  return panel(`${heruMascotSvg(mood)}<div><strong>Horus</strong><p>${message}</p>${extra}</div>`,'falcon');
}
function intro() {
  return `<section class="story-cover"><img class="story-cover-image" src="${images}gem-facade.jpg" alt="" fetchpriority="high"><div class="story-cover-copy"><p class="eyebrow">Grand Egyptian Museum · Giza</p><h1 tabindex="-1">Your ticket is confirmed</h1><p>Sample booking. Plan what to see and how to get there with Horus.</p><div class="row"><a class="button" href="#visit-question">${arrow('Plan my visit')}</a><button type="button" class="ghost" data-act="quick-nav" data-value="map">${arrow('Explore the map')}</button></div><p class="subtle">All map geometry, indoor locations, queues, and operational events in this demo are simulated.</p></div></section>`;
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
function passportHeruChoice() {
  const mustName=state.must.length?stop(state.must[0])?.name:'';
  if (mustName && state.restBreak) return `I’ve kept ${mustName} on the plan and saved time for a break before you head out.`;
  if (mustName && state.stepFree) return `I’ve kept ${mustName} on a step-free route using lifts throughout the building.`;
  if (mustName) return `I’ve protected ${mustName} on your timeline and arranged the surrounding stops to fit your time.`;
  if (state.restBreak) return 'I’ve built your route around your interests and saved time for a break before you head out.';
  return 'I’ve ordered these stops to match your interests and keep your walking time comfortable.';
}
function before() {
  const draft=visitDraft();
  const planning=draft.editing||(!draft.plans&&!state.plan.length);
  if (planning) return `${intro()}<div class="previsit-story">${previsitScreen()}${companion('Take your time — I’ll keep this short and save your preferences on this device.','think')}</div>`;
  if (draft.saved&&!draft.showPlan) return panel(`<div class="completion-welcome"><div class="completion-heru heru-victory-once">${heruMascotSvg('dance')}</div><div><h1 tabindex="-1">You’re ready to explore GEM</h1><p>Horus saved your itinerary and visitor profile on this device. See you at the museum!</p>${primary(arrow('View my visit plan'),'pre-view')}</div></div>`,'stack visit-saved');
  const route=panel(`<div class="section-head"><h2 id="visit-itinerary" tabindex="-1">Visit plan</h2><span class="tag">${visitTimeLabel()}</span></div>
    ${previsitReview()}
     ${state.plan.length?`${planReview()}<div class="story-next"><div><strong>Ready to head inside?</strong><p class="subtle">Estimated timings and route geometry are simulated. Your profile stays on this device.</p></div>${draft.saved?primary(arrow('Begin my visit'),'activate'):primary(arrow('Save visit plan'),'pre-save')}</div>`:'<p class="notice">No complete route fits these choices yet. Edit your preferences to try again.</p>'}`,'stack');
  return `${banner('Before the visit',draft.saved?'Your saved visit plan':'Review your visit plan','Check the stops and order before you go.')}
     <div class="layout"><div class="stack">${route}</div><aside class="stack">${companion(passportHeruChoice(),'ready')}${walkPanel()}</aside></div>`;
}
function map() {
  const group=blueprintGroups[mapLayer]??blueprintGroups.campus;
  if (!group.sheets.includes(mapSheet)) mapSheet=group.sheets[0];
  const sheet=blueprintSheets[mapSheet];
  const points=mapSheet==='access'?siteMaps.gates.points:[];
  const selected=points.length?(mapPoint??points[0][0]):'';
  const point=points.find(([id])=>id===selected);
  return `<fieldset><legend class="sr">Blueprint collection</legend><div class="row map-tabs">${Object.entries(blueprintGroups).map(([id,item])=>
    chip(item.label,'map-layer',id,mapLayer===id,'chip')
  ).join('')}</div></fieldset>
  ${group.sheets.length>1?`<label class="map-select">Choose a reference sheet<select data-map-sheet>${group.sheets.map(id=>`<option value="${id}" ${id===mapSheet?'selected':''}>${html(blueprintSheets[id].label)}</option>`).join('')}</select></label>`:''}
  <figure class="blueprint-viewer">
    <div class="site-map" style="aspect-ratio:${sheet.width}/${sheet.height}">
      <img src="${images+sheet.image}" alt="${html(sheet.alt)}" decoding="async">
    </div>
    <figcaption class="map-accuracy-note">${html(sheet.source)}. ${html(sheet.note)}</figcaption>
  </figure>
  ${points.length?`<label class="map-select">Access marker details<select data-map-point>${points.map(([id,label])=>`<option value="${id}" ${id===selected?'selected':''}>${html(label)}</option>`).join('')}</select></label>
    ${point?`<p class="map-info"><strong>${html(point[1])}</strong><span>${html(point[4])}</span></p>`:''}`:''}`;
}
function openBlueprintsDialog() {
  dialog.classList.add('blueprint-dialog');
  dialog.innerHTML = `<div class="section-head"><h2 id="dialog-title">GEM Reference Blueprints</h2><form method="dialog"><button class="ghost" aria-label="Close blueprints">Close</button></form></div>
    <p class="subtle">Supplied GEM campus, interior, gate and exit plans. Use the Active Route Map for route interaction.</p>
    <div class="stack" data-blueprints-body>${map()}</div>`;
  dialog.setAttribute('aria-labelledby','dialog-title');
  if (!dialog.open) dialog.showModal();
}
function mapPanel(forRoute=false) {
  return panel(`<h2 id="route-map" tabindex="-1">GEM Reference Blueprints</h2>${map()}
  ${forRoute ? `<hr class="divider"><h3>Visit order</h3><p class="subtle">Indoor stop locations and walking paths are illustrative. Follow museum signage.</p>${list(state.plan)}` : ''}`,'stack');
}
function groupPanel() {
  if (state.mode !== 'group') return '';
  if (state.group) return panel(`<h3>${state.group.kind === 'friends' ? 'Friends group' : 'Community group preview'}</h3><p>${html(state.group.detail)}</p><p class="subtle">Sample group on this device. This preview uses local quest progress.</p>${chip('Leave group','leave')}`);
  return panel(`<h3>Explore together</h3><div class="row">${chip('Create friends code','group-create')}${chip('Find community group','community')}</div><form id="join-form" class="row"><label>Shared friends code<input name="code" value="${html(entry.get('join')?.slice(0,8))}" maxlength="8" pattern="[A-Za-z0-9]{4,8}" required placeholder="e.g. GEM426"></label><button class="ghost">Join group</button></form>`,'stack');
}
function currentPanel() {
  const item = currentStop();
  if (state.visitDemo?.active) {
    if (!item) return panel('<h2>Visit complete</h2><p>Horus is preparing your visit summary.</p>');
    return panel(`${picture(item)}<div>${tag(item)}<h2>${item.name}</h2><p class="subtle">Horus is guiding the simulated route automatically. No checkpoint tap is needed. Location and map data are simulated.</p></div>`,'current');
  }
  if (!item) return panel('<h2>Route complete</h2><p>Your visited stops and quest progress are ready for the journal.</p>');
  const anchor = campusAnchor[item.id]??'Illustrative museum stop';
  return panel(`${picture(item)}<div>${tag(item)}<h2>${item.name}</h2><p class="subtle">Demo checkpoint · <strong>${anchor}</strong>. This preview does not confirm physical location; follow on-site signs.</p><div class="row">${primary('Confirm demo checkpoint','visit',item.id)}</div></div>`,'current');
}
function questPanel() {
  const item = stop(state.visited.at(-1)) || currentStop();
  if (state.mode === 'regular' || !item) return '';
  const done = state.quests.includes(item.id);
  const proof = state.questProofs?.[item.id];
  const challenge=visitChallenge(item.id);
  const reached=state.position===item.id&&state.visited.includes(item.id);
  const canPlay=state.mode!=='group'||state.group;
  const gameId=visitExperience().game;
  const key=evidenceKey('itinerary',item.id,gameId,'');
  const pendingPhoto=pendingEvidencePhotos.get(key);
  const feedback=visitFeedback?.id===item.id&&visitFeedback?.mode==='itinerary'?visitFeedback.message:'';
  return panel(`<p class="eyebrow">${state.mode === 'group' ? 'Group' : 'Solo'} quest · ${html(visitGames[gameId].title)} · ${item.name}</p><h3 id="dv-challenge-${item.id}" tabindex="-1">${html(challenge?.title??'Map check')}</h3>
    ${done?`<div class="dv-success"><p>Checkpoint, map answer, and evidence recorded.</p>${proof?.note?`<p class="subtle"><strong>Your observation:</strong> ${html(proof.note)}</p>`:''}${proof?.photoDataUrl?`<p><img src="${proof.photoDataUrl}" alt="Submitted quest evidence photo" style="max-width:140px;border-radius:8px;margin-top:6px"></p>`:proof?.photoName?`<p class="subtle"><strong>Photo attached:</strong> ${html(proof.photoName)}</p>`:''}</div>`:!canPlay?'<p class="subtle">Join a group before recording a shared quest.</p>':!reached?'<p class="subtle">Confirm the demo checkpoint at this stop before answering and submitting evidence.</p>':`
      <p>${html(challenge.task??'')}</p>
      <form class="evidence-form" data-dv-evidence-form data-id="${html(item.id)}" data-mode="itinerary" data-session="" data-game="${html(gameId)}">
        <fieldset class="stack">
          <legend class="label">1. Map check: ${html(challenge.prompt)}</legend>
          <div class="dv-options">${challenge.options.map((option,index)=>`<label class="check"><input type="radio" name="choice" value="${index}" required><span>${html(option)}</span></label>`).join('')}</div>
        </fieldset>
        <label class="stack">
          <span class="label">2. Provide evidence you completed this quest</span>
          <textarea class="evidence-input" name="note" rows="3" maxlength="320" placeholder="Describe what you observed at ${html(item.name)} (at least 10 characters), or attach a photo below."></textarea>
        </label>
        <label class="stack">
          <span class="subtle">Optional photo evidence (stored only on this device for this demo)</span>
          <input type="file" name="photo" accept="image/*" capture="environment" data-evidence-key="${html(key)}">
          ${pendingPhoto?`<small class="subtle">Photo ready: ${html(pendingPhoto.name)}</small>`:''}
        </label>
        <button type="submit" class="button">Verify quest &amp; submit evidence</button>
      </form>`}
    ${feedback&&!done?`<p class="error">${html(feedback)}</p>`:''}`,'stack dv-challenge');
}
function signals() {
  return panel(`<details${state.crowd || state.lift ? ' open' : ''}><summary>Future preview · venue signals</summary><p class="subtle">Simulate a busy gallery zone or an unavailable lift. Try replacing the next stop using these sample signals.</p><div class="row" style="margin-top:9px">${chip('Main Galleries busy','signal','crowd',state.crowd)}${chip('Lift unavailable','signal','lift',state.lift)}${chip('Apply sample signals','adapt','signals')}</div></details>`,'action-panel');
}
function itineraryDuring() {
  if (state.navFree) return `${banner('During the visit','Explore GEM freely.','Pick any mapped destination on the Active Route Map, or open Blueprints for reference.')}
    <div class="layout live-layout"><div class="stack visit-tools">${panel(`<h2>Explore at your pace</h2><p>Choose a destination on the Active Route Map, or open the supplied GEM reference blueprints.</p><div class="row">${chip('Open blueprints','walk-blueprints')}${chip(state.plan.length?'Back to my itinerary':'Back to planning','walk-resume')}${state.freeReturn===1?chip('Journey Passport','dv-passport'):''}</div>`,'stack')}${visitStopTools()}${companion('I can guide you to any mapped stop you select.')}</div><aside class="stack">${walkPanel()}</aside></div>`;
  if (state.visitDemo?.needsStaff) return `${banner('Route needs help','Ask museum staff for an accessible route.','The sample graph found no feasible route for these preferences. Do not rely on this preview for live directions.')}
    <div class="layout live-layout"><div class="stack">${panel(`<h2>Horus paused the simulation</h2><p>${html(state.notice)}</p><p class="subtle">No further movement or event timers are running.</p>`,'stack')}</div><aside class="stack">${walkPanel()}</aside></div>`;
  if (state.visitDemo?.active) {
    const next=currentStop();
    const completed=state.visited.length;
    const mood=state.visitDemo.events?.queueDelay?'think':state.visitDemo.events?.liftClosure?'concern':'smile';
    const eventNote=state.visitDemo.events?.queueDelay
      ? `Simulated queue (+${state.queueDelay} min) · itinerary updated automatically.`
      : state.visitDemo.events?.liftClosure
        ? 'Simulated lift closure · rerouted automatically from your current position.'
        : 'Simulated indoor location is advancing automatically along your route.';
    return `${banner('During your visit',next?`Heading to ${next.name}`:'Finishing your visit',eventNote,`<span class="tag">${completed}/${state.plan.length} stops</span>`)}
      <div class="layout live-layout"><div class="stack visit-tools">
        ${companion(state.notice||'Follow the glowing path on the map — I’ll guide you step by step and handle any surprises.',''+mood)}
        ${currentPanel()}
        ${panel(`<div class="row">${chip(state.voiceGuidance?'Voice guidance: On':'Voice guidance: Off','toggle-voice','',Boolean(state.voiceGuidance))}${chip('Open supplied blueprints','walk-blueprints')}</div><p class="subtle">Map geometry, live location, queues, and operational events are simulated.</p>`,'action-panel')}
      </div><aside class="stack">${walkPanel()}</aside></div>`;
  }
  const completed = state.visited.length;
  const label = `${completed}/${state.plan.length} stops · ${state.quests.length} quests`;
  return `${banner('During the visit','Follow your trail.',`${state.minutes===null?'No fixed end time':`${Math.max(0,state.minutes-elapsed())} minutes left in your plan`} · ${state.stepFree ? 'Step-free preference on' : 'Standard access preference'}`,`<span class="tag">${label}</span>`)}
  <div class="layout live-layout"><div class="stack visit-tools">
  ${panel(`${mapDemo?'':`<div class="row">${chip('Switch experience','dv-mode','')}${chip('Open blueprints','walk-blueprints')}${chip('Journey Passport','dv-passport')}</div>`}<fieldset><legend class="label">Navigation mode</legend><div class="row">${modes.map(([id,name]) => chip(name,'mode',id,state.mode===id)).join('')}</div></fieldset>`,'stack action-panel')}
  ${groupPanel()}${currentPanel()}${visitStopTools()}${questPanel()}
  ${companion(state.notice || 'If your energy changes, I can suggest a different next stop within your time and access preferences.')}
  ${currentStop() ? panel(`<div class="row">${chip('Feeling bored?','adapt','bored')}${chip('Need a quiet break','adapt','quiet')}<a class="ghost" href="#walk-title">Open active map</a></div>`,'action-panel') : ''}
  ${signals()}
  ${panel(`<div class="row between"><span class="subtle">${completed || visitCompletions().length ? 'Finish when you’re ready.' : 'Visit a stop or complete a challenge to unlock your journal.'}</span><button class="button" data-act="finish" ${completed || visitCompletions().length ? '' : 'disabled'}>${arrow('Finish visit')}</button></div>`,'action-panel')}
  </div><aside class="stack">
  ${walkPanel()}
  </aside></div>`;
}
function journal() {
  if (state.completedVisit) return completedJournal();
  const visit = state.history.at(-1);
  const earlier = state.history.slice(0,-1);
  const earned = visit.visited.length * 10 + visit.quests.length * 15 + visitChallengePoints(visit.activities??[]) + 25;
  return `${banner('After the visit','Take the visit with you.',`Visit ${state.history.length} · ${earned} points earned this visit`,`<span class="tag">${state.points} points available</span>`)}
  <div class="layout"><div class="stack">
  ${panel(`<h2>Your visit journal</h2><div class="summary-cards"><div class="stat"><b>${visit.visited.length}</b>Visited</div><div class="stat"><b>${visit.quests.length+(visit.activities?.length??0)}</b>Verified quests</div><div class="stat"><b>${visit.liked.length}</b>Favorites</div></div>
  <div>${visit.visited.map(id=>`<div class="history-stop"><div><strong>${stop(id).name}</strong><div class="subtle">${stop(id).area}</div></div>${chip(visit.liked.includes(id)?'Liked':'Like','like',id,visit.liked.includes(id))}<label class="sr" for="rate-${id}">Rate ${stop(id).name}</label><select id="rate-${id}" class="stop-rating" data-rate="${id}"><option value="">Rate stop</option>${[5,4,3,2,1].map(rating=>`<option value="${rating}" ${visit.ratings?.[id]===rating?'selected':''}>${rating} / 5</option>`).join('')}</select></div>`).join('')}</div>`,'stack')}
  ${visit.quests?.length?panel(`<h2>Verified quests</h2><ul class="dv-activity-list">${visit.quests.map(id=>`<li><div><strong>${html(visitChallenge(id)?.title??stop(id).name)}</strong><small>Demo checkpoint + correct map answer · ${html(stop(id).name)}</small></div><span class="tag">Verified</span></li>`).join('')}</ul>`,'stack'):''}
  ${visit.activities?.length?visitProgressPanel(visit.activities):''}
  ${panel(`<h2>How was the visit?</h2><form class="stack" id="feedback-form"><label>What would you like to rate?<select name="topic">${['Overall visit','Navigation','Exhibitions','Quests'].map(topic=>`<option ${visit.feedback?.topic===topic?'selected':''}>${topic}</option>`).join('')}</select></label><label>Rating<select name="rating" aria-label="Rating" required><option value="">Choose a rating</option>${[5,4,3,2,1].map(rating=>`<option value="${rating}" ${visit.feedback?.rating===rating?'selected':''}>${rating} / 5</option>`).join('')}</select></label><label>Comments (optional)<textarea name="comments" rows="2" maxlength="300">${html(visit.feedback?.comments)}</textarea></label><div class="row"><button class="ghost">Save feedback</button>${visit.feedback ? '<span class="tag">Feedback saved</span>' : ''}</div></form>`)}
  ${earlier.length ? panel(`<h2>Previous visits</h2><ol class="route">${earlier.map((past,index)=>`<li><span class="stop-index">${index+1}</span><div><strong>Visit ${index+1}</strong><small>${[...past.visited.map(id=>stop(id).name),`${past.quests.length+(past.activities?.length??0)} challenges`].join(' · ')}</small></div></li>`).join('')}</ol>`) : ''}
  </div><aside class="stack">
  ${panel(`<p class="eyebrow">Horus rewards</p><h2>${state.points} points</h2><p class="subtle">Demo offers and sample voucher codes.</p><div>${rewards.map(item=>{
    const voucher = state.vouchers.find(value=>value.id===item.id);
    return `<div class="reward"><div><strong>${item.name}</strong><div class="subtle">${voucher ? html(voucher.code) : item.cost+' points'}</div></div>${voucher ? '<span class="tag">Claimed</span>' : `<button type="button" class="ghost" data-act="redeem" data-value="${item.id}" ${state.points < item.cost ? 'disabled' : ''}>Claim<span class="sr"> ${item.name}</span></button>`}</div>`;
  }).join('')}</div>`)}
  ${chip('Journey Passport','dv-passport')}
  ${walkPanel()}
  </aside></div>`;
}
function completedJournal() {
  const completed=state.completedVisit;
  const highlight=stop(completed.highlightId);
  const visitStops=(completed.visited??[]).map(id=>stop(id)).filter(Boolean);
  const twin=completed.twinRole?egyptianTwins[completed.twinRole]:null;
  const farewell=completed.hadBreak
    ? 'You made it! You met a pharaoh, outsmarted a queue, and still had time to put your feet up. Thanks for exploring with me. You made my day!'
    : 'You made it! You saw your highlight, outsmarted a queue, and navigated the galleries like a pro. Thanks for exploring with me. You made my day!';
  return `${banner('Visit complete','Thanks for exploring GEM with me.','Your simulated visit is complete. Here is your saved Journey Passport summary.',`<span class="tag">Visit complete</span>`)}
    <div class="layout completion-layout">
      <div class="stack">
        ${panel(`<div class="completion-welcome"><div class="completion-heru">${heruMascotSvg('dance')}</div><div><p class="eyebrow">Horus’s farewell</p><h2>That was a wonderful visit.</h2><p>${farewell}</p></div></div>
          <p class="notice" role="status">${completed.savedOnDevice?'Profile saved on this device':'This browser blocked local storage. Keep this tab open to retain your summary.'}</p>`,'stack completion-card')}
        ${highlight?panel(`<p class="eyebrow">Your visit highlight</p><div class="completion-highlight">${picture(highlight)}<div><h2>${html(highlight.name)}</h2><p>${html(highlight.area)}</p><p class="subtle">${html(demoStopDescriptions[highlight.id]??'A highlight from your personal route.')}</p></div></div>`,'stack'):''}
        ${panel(`<div class="section-head"><h2>Places visited</h2><span class="tag">${visitStops.length} stops</span></div>
          <ol class="route completion-stops">${visitStops.map((item,index)=>`<li><span class="stop-index">${index+1}</span><div><strong>${html(item.name)}</strong><small>${html(item.area)} · Simulated stop</small></div>${item.id===completed.highlightId?'<span class="tag">Highlight</span>':''}</li>`).join('')}</ol>
          <p class="subtle">Estimated visit: ${completed.minutes} minutes · ${state.stepFree?'Step-free route saved · ':''}Map, location, queues, and events were simulated.</p>
          ${twin?`<div class="heru-twin-result completion-twin"><img src="${images}guide-${twin.id}.webp" alt="Illustration of ${html(twin.name)}"><div><span class="tag">Optional Egyptian Twin</span><strong>${html(twin.name)} · ${html(twin.role)}</strong><p>${html(twin.reason)}</p></div></div>`:''}`,'stack')}
      </div>
      <aside class="stack">${panel(`<h2>Saved on this device</h2><p>Your preferences, accessibility settings, completed itinerary, and visit summary stay saved here when you refresh.</p><p class="subtle">Simulated movement, event timers, and guidance audio have stopped.</p>`,'stack')}</aside>
    </div>`;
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
  applyShellPreferences();
  if (state.completedVisit&&!state.completedVisit.endingPlayed) {
    const dancer=main.querySelector('.completion-heru');
    if (dancer) {
      requestAnimationFrame(()=>dancer.classList.add('heru-victory-once'));
      state.completedVisit.endingPlayed=true;
      save();
    }
  }
  installMapPan();
  if (!main.querySelector('[data-walk-map]')) announceDiscoveryPosition();
  applyVisitText();
  companionContent();
  maybeShowHeruNudge();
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
  mapSheet = 'campus';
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
  mapSheet = 'campus';
  mapPoint = null;
  state.notice = `${stop(replacement).name} replaces ${item.name}.${reason==='signals' ? ' Based on sample venue signals.' : ''}`;
}
function startReturn() {
  return;
}
function showDialog(title, detail, confirmAction, confirmLabel) {
  dialog.classList.remove('blueprint-dialog');
  dialog.innerHTML = `<h2 id="dialog-title">${title}</h2><p>${detail}</p><div class="row">${primary(confirmLabel,confirmAction)}<form method="dialog"><button class="ghost" autofocus>Cancel</button></form></div>`;
  dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.showModal();
}
function finishVisit() {
  if (state.stage !== 1 || state.completedVisit || !state.visited.length) return;
  stopVisitSimulation();
  const highlightId=state.must.find(id=>state.visited.includes(id))||state.visited.at(-1);
  const names=state.visited.map(id=>stop(id)?.name).filter(Boolean);
  state.visitDemo={...(state.visitDemo??{}),active:false,completed:true};
  state.navExit=false;
  state.navTarget='';
  state.history.push({visited:[...state.visited],quests:[...state.quests],questProofs:{...state.questProofs},activities:visitCompletions(),liked:[],ratings:{},feedback:null});
  state.completedVisit={
    highlightId,visited:[...state.visited],stopNames:names,
    minutes:elapsed(),endedAt:new Date().toISOString(),twinRole:state.heruTwinOpen?state.twinRole:'',
    hadBreak:Boolean(state.restBreak&&state.visited.includes('plaza')),
    endingPlayed:false,savedOnDevice:true
  };
  state.stage=2;
  view=2;
  mapLayer='campus';
  mapSheet='campus';
  mapPoint=null;
  navResetView();
  const saved=save();
  state.completedVisit.savedOnDevice=saved;
  heruMood='dance';
  render('top');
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
    case 'quick-nav':
      if (state.completedVisit) return;
      if (state.visitDemo?.active && value!=='map' && value!=='heru') return;
      if (value==='plan') {
        view=0;
        editingEmail=false;
        render('top');
      } else if (value==='map') {
        if (view===1&&main.querySelector('[data-walk-map]')) {
          jumpToWalk();
        } else {
          enterFreeExploration();
        }
      } else if (value==='heru') {
        if (document.querySelector('#falcon-panel').hidden) openFalcon();
      } else if (value==='passport') {
        passportBack=view;
        view=4;
        render('top');
      }
      return;
    case 'toggle-voice':
      state.voiceGuidance=!state.voiceGuidance;
      if (!state.voiceGuidance && 'speechSynthesis' in window) speechSynthesis.cancel();
      save();
      render('[data-act="toggle-voice"]');
      return;
    case 'toggle-theme':
      state.theme=state.theme==='dark'?'light':'dark';
      save();
      applyShellPreferences();
      return;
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
      if (state.visitDemo?.active && Number(value)!==1) return;
      if (view!==Number(value)) navResetView();
      view = Number(value); render('top'); return;
    case 'map-layer':
      mapLayer = value;
      mapSheet = blueprintGroups[value]?.sheets[0]??'campus';
      mapPoint = null;
      if (dialog.open && dialog.querySelector('[data-blueprints-body]')) {
        dialog.querySelector('[data-blueprints-body]').innerHTML = map();
        dialog.querySelector(nextFocus)?.focus({preventScroll:true});
      } else render(nextFocus);
      return;
    case 'map-sheet':
      mapSheet = blueprintGroups[mapLayer]?.sheets.includes(value)?value:'campus';
      mapPoint = null;
      if (dialog.open && dialog.querySelector('[data-blueprints-body]')) {
        dialog.querySelector('[data-blueprints-body]').innerHTML = map();
        dialog.querySelector('[data-map-sheet]')?.focus({preventScroll:true});
      } else render(nextFocus);
      return;
    case 'reset': showDialog('Reset the demo?', 'This clears your local visit history, preferences and rewards.', 'reset-confirm','Reset my demo'); return;
    case 'reset-confirm': dialog.close(); stopVisitSimulation(); state = initialState(); changeStage(0); return;
    case 'activate':
      if (visitDraft().saved && state.plan.length && !state.completedVisit) {
        stopVisitSimulation();
        Object.assign(state,{visited:[],quests:[],questProofs:{},closedLifts:[],visitDemo:null,
          position:state.positionSource==='checkpoint'?state.position:'',previousPosition:'',walkedMinutes:0,navTarget:'',navExit:false,
          navFree:false,navAuto:false,navAvoid:false,navSample:false,notice:'',duringVisit:{mode:'classic',game:'look-and-find'}});
        changeStage(1);
        jumpToWalk();
        return;
      }
      if (!state.completedVisit && state.plan.length) {
        stopVisitSimulation();
        Object.assign(state,{
          stage:0,visited:[],quests:[],questProofs:{},
          closedLifts:[],queueDelay:0,visitDemo:{active:true,startedAt:Date.now(),events:{liftClosure:false,queueDelay:false},droppedStops:[]},
          completedVisit:null,position:state.arrival,previousPosition:'',walkedMinutes:0,
          duringVisit:{mode:'itinerary',game:'look-and-find'},navTarget:'',navExit:false,
          navFree:false,navAuto:false,navAvoid:false,notice:''
        });
        state.previousPosition='';
        state.navExit=false;
        state.navFree=false;
        state.walkedMinutes=0;
        state.navTarget='';
        changeStage(1);
        toggleDemoWalk();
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
      status.textContent = `Demo checkpoint confirmed at ${stop(value).name}. 10 points earned.`;
      nextFocus = state.mode !== 'regular' ? '[data-act="quest"], [data-act="finish"]' : '[data-act="visit"], [data-act="finish"]';
      break;
    case 'quest':
      {
        const [id,choice]=String(value??'').split(':');
        const challenge=visitChallenge(id);
        if (state.mode==='regular' || (state.mode==='group' && !state.group) || !state.visited.includes(id) ||
          state.position!==id || state.quests.includes(id) || !challenge || Number(choice)!==challenge.answer) {
          status.textContent=state.visited.includes(id)&&state.position===id?'That answer does not match the map. Check the map label and try again.':'Confirm the demo checkpoint before answering.';
          break;
        }
        state.quests.push(id);
        state.questProofs??={};
        state.questProofs[id]={checkpoint:id,answerIndex:Number(choice),method:'demo-checkpoint-map-question',verifiedAt:new Date().toISOString()};
      }
      state.points += 15;
      status.textContent = `Quest verified at ${stop(value.split(':')[0]).name}. 15 points earned.`;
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
    else if (/^(falcon|twin|ar|heru)-/.test(act)) guideAction(act,value);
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
  if (input.matches('[data-walk-layer]')) {
    if (!Object.hasOwn(gemLayers,input.value)) return;
    Object.assign(navUi,{layer:input.value,mapView:'2d',zoom:1,x:0,y:0,inspected:'',follow:false});
    save();
    render('[data-walk-layer]');
    return;
  }
  if (input.dataset.walkSetting) {
    const key=input.dataset.walkSetting;
    state[key]=input.value;
    if (key==='position') { state.previousPosition='';state.positionSource='manual'; }
    if (key==='navTarget') { state.navExit=false; if (state.navFree && !input.value) state.navTarget=''; }
    navResetView();
    save();
    render(`[data-walk-setting="${key}"]`);
    main.querySelector('.walk-settings')?.setAttribute('open','');
    return;
  }
  if (input.hasAttribute('data-map-sheet')) {
    mapSheet=blueprintGroups[mapLayer]?.sheets.includes(input.value)?input.value:'campus';
    mapPoint=null;
    render('[data-map-sheet]');
    return;
  }
  if (input.hasAttribute('data-map-point')) {
    mapPoint = input.value;
    render('[data-map-point]');
    return;
  }
  if (input.dataset.evidenceKey) {
    readEvidencePhoto(input.files?.[0], input.dataset.evidenceKey);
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
  if (form.hasAttribute('data-dv-evidence-form')) { submitQuestEvidence(form); return; }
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
dialog.addEventListener('change', event => {
  const input = event.target;
  if (input.hasAttribute('data-map-sheet') && dialog.querySelector('[data-blueprints-body]')) {
    mapSheet = blueprintGroups[mapLayer]?.sheets.includes(input.value)?input.value:'campus';
    mapPoint = null;
    dialog.querySelector('[data-blueprints-body]').innerHTML = map();
    dialog.querySelector('[data-map-sheet]')?.focus({preventScroll:true});
    return;
  }
  if (input.hasAttribute('data-map-point') && dialog.querySelector('[data-blueprints-body]')) {
    mapPoint = input.value;
    dialog.querySelector('[data-blueprints-body]').innerHTML = map();
    dialog.querySelector('[data-map-point]')?.focus({preventScroll:true});
  }
});
dialog.addEventListener('close', () => dialog.classList.remove('blueprint-dialog','ar-guide-dialog'));
setupGuide();
setupPrevisitForms();
setupOccupancyFeed();
if (state.stage===0 && state.previsit?.plans?.best?.exit===undefined && state.previsit?.plans && !state.previsit.editing) { generatePrevisit();save(); }
if (pendingVisitCheckpoint) view=4;
render();
openInvitedGroup();
setupSharedGroup();
if (mapDemo && view===1) jumpToWalk();
if (state.visitDemo?.active&&view===1) window.setTimeout(resumeVisitSimulation,220);
