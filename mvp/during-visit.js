'use strict';

const visitModes = {
  classic:{title:'Classic Map',quote:'I just want to find a place.',detail:'Find a gallery, landmark or visitor service and get directions.',icon:'pin'},
  solo:{title:'Solo Adventure',quote:'I want to play and explore on my own.',detail:'Follow your curiosity, solve challenges and earn personal badges.',icon:'spark'},
  social:{title:'Social Competition',quote:'I want to play and compete with others.',detail:'Try shared challenges and climb a simulated leaderboard.',icon:'group'}
};
const visitQuiz = {
  atrium:{title:'Read the map',prompt:'Where does the GEM visitor map mark the Colossal Statue of Ramesses II?',options:['Grand Hall','Khufu’s Boats Museum','Ticketing Building'],answer:0},
  boatFirst:{title:'Follow the boat',prompt:'Which destination would you select on the map to find the boat exhibits?',options:['Grand Staircase','Khufu’s Boats Museum','Obelisk Plaza'],answer:1},
  tutLifestyle:{title:'Find the right gallery',prompt:'On which floor does the visitor map list the Tutankhamun Galleries?',options:['First floor','Second floor','Third floor'],answer:2}
};
const visitBadges = [
  {label:'First Discovery',icon:'spark',requirement:'Complete your first challenge.',earned:activities=>activities.length>0},
  {label:'Falcon Explorer',icon:'eye',requirement:'Complete three solo challenges.',earned:activities=>activities.filter(item=>item.mode==='solo').length>=3},
  {label:'Friendly Rival',icon:'group',requirement:'Complete two competition challenges.',earned:activities=>activities.filter(item=>item.mode==='social').length>=2}
];
const checkpointParam = new URLSearchParams(location.search).get('checkpoint');
let pendingVisitCheckpoint=Object.hasOwn(gemNodes,checkpointParam)?checkpointParam:'';
let passportBack=0;
let visitFeedback=null;

function visitExperience() { return state.duringVisit??={mode:'',soloIds:[],activities:[],session:'',sessions:{}}; }
function visitCompletions() { return state.duringVisit?.activities??[]; }
function visitChallengePoints(activities=visitCompletions()) { return activities.reduce((sum,item)=>sum+item.points,0); }

function visitChallenge(catalogueId) {
  const item=stop(catalogueId);
  if (!item) return null;
  if (visitQuiz[catalogueId]) return {item,points:15,...visitQuiz[catalogueId]};
  const prompt=catalogueId==='royal'?'Look for a repeated royal motif. Can you describe where you saw it?':item.quest;
  return {item,points:15,title:`Look closer · ${item.name}`,prompt};
}

function visitChallengeIds(team=false) {
  const answers=state.previsit?.answers;
  const interests=[...new Set([...selections(pickInterests()),...selections(answers?.motivation).flatMap(id=>motivationTags[id]??[])])];
  const members=team?groupPreferences():[];
  const teamInterests=[...new Set(members.flatMap(member=>selections(member.subjects)))];
  const priorities=new Set([...selections(state.must),...members.flatMap(member=>selections(member.must))]);
  const twin=new Set(egyptianTwins[state.twinRole]?.recommendations??[]);
  const rank=item=>Number(priorities.has(item.id))*20+Number(state.plan.includes(item.id))*14+Number(twin.has(item.id))*5+score(item,interests)+score(item,teamInterests);
  return catalog.filter(item=>item.quest && (!state.stepFree||item.access))
    .sort((a,b)=>rank(b)-rank(a)||(state.previsit?.access?.short?a.time-b.time:0))
    .slice(0,team?3:5).map(item=>item.id);
}

function visitProgressPanel(activities=visitCompletions()) {
  const badges=visitBadges.filter(badge=>badge.earned(activities));
  return panel(`<div class="dv-heading"><h2>Explore progress</h2><span class="tag">${visitChallengePoints(activities)} challenge points</span></div>
    ${activities.length?`<ul class="dv-activity-list">${activities.map(activity=>`<li><div><strong>${html(visitChallenge(activity.id)?.title??activity.id)}</strong><small>${html(stop(activity.id)?.name)} · ${activity.mode==='solo'?'Solo Adventure':`Competition ${html(activity.session)}`}</small></div><span>+${activity.points}</span></li>`).join('')}</ul>`:'<p class="subtle">Your completed challenges will appear here.</p>'}
    <h3>Achievements</h3><div class="dv-badges">${visitBadges.map(badge=>`<div data-earned="${badges.includes(badge)}">${visitIcon(badge.icon)}<span><strong>${badge.label}</strong><small>${badges.includes(badge)?'Earned':badge.requirement}</small></span></div>`).join('')}</div>`,'stack dv-progress');
}

function journeyPassport() {
  const finished=state.stage>=2;
  const saved=finished?state.history.at(-1):null;
  const activities=saved?.activities??visitCompletions();
  const group=groupPreferences();
  const parties=selections(state.previsit?.answers?.group).map(id=>previsitGroups.find(([key])=>id===key)?.[1]).filter(Boolean);
  const visits=saved?.visited??state.visited;
  const where=pendingVisitCheckpoint?gemNodes[pendingVisitCheckpoint]:null;
  const beforeVisit=state.stage===0;
  const canEnter=beforeVisit?Boolean(state.account&&state.plan.length):!finished&&!state.navFree;
  const backLabel=finished?'Open visit journal':beforeVisit?'Back to planning':state.navFree?'Return to navigation':'';
  return `<div class="dv">${banner('Your GEM visit','Journey Passport',state.account?.name?`Welcome, ${html(state.account.name)}. Find your plan, activities and achievements here.`:'Find your plan, activities and achievements here.')}
  <div class="layout"><div class="stack">
    ${where?panel(`<h2>Confirm your location</h2><p>The checkpoint link points to <strong>${html(where.name)}</strong>. Confirm when you’re at the sign or landmark.</p>${primary('Confirm this checkpoint','dv-checkpoint')}`,'stack'):''}
    ${panel(`<div class="dv-heading"><h2>${finished?'Visit summary':'Your itinerary'}</h2>${state.plan.length?`<span class="tag">${visitTimeLabel()}</span>`:''}</div>
    ${state.plan.length?`<ol class="dv-activity-list">${state.plan.map(id=>`<li><strong>${html(stop(id)?.name)}</strong><small>${visits.includes(id)?'Visited':'Planned stop'}</small></li>`).join('')}</ol>`:'<p class="subtle">Build an itinerary to personalize your During Visit experience.</p>'}
    ${parties.length?`<p class="subtle">Visiting with ${html(parties.join(', '))}${group.length?` · ${html(group.map(member=>member.name).join(', '))}`:''}</p>`:''}
    ${state.position&&!finished?`<p class="subtle">Current checkpoint · ${html(gemNodes[state.position]?.name)}</p>`:''}
    <div class="row">${canEnter?primary(arrow('Enter During Visit'),beforeVisit?'activate':'dv-continue'):''}${state.stage===1?chip('Add a stop','story-add'):''}${backLabel?chip(backLabel,'dv-back'):''}</div>`,'stack')}
    ${visitProgressPanel(activities)}
  </div><aside class="stack">${visitTwinPanel(finished)}${companion('I’ll keep track of your discoveries as you switch between the map and your adventures.')}</aside></div></div>`;
}

function visitTwinPanel(finished=false) {
  const twin=egyptianTwins[state.twinRole];
  if (!twin) return panel(`<h2>Egyptian Twin</h2><p>Find an optional trail inspired by your Egyptian Twin.</p>${chip('Take the Egyptian Twin quiz','twin-open')}`,'stack');
  const trail=twin.recommendations.filter(id=>!state.stepFree||stop(id)?.access);
  return panel(`<div class="dv-twin"><img src="${images}guide-${twin.id}.webp" alt=""><div><p class="eyebrow">Egyptian Twin</p><h2>${twin.name}</h2><p class="subtle">${twin.role}</p></div></div>
    <h3>Explore your Twin’s trail</h3>${trail.length?`<div class="row">${trail.map(id=>state.stage===1&&!finished?chip(html(stop(id).name),'dv-location',id):`<span class="tag">${html(stop(id).name)}</span>`).join('')}</div>`:'<p class="subtle">Your step-free preference currently filters this trail.</p>'}`,'stack');
}

function visitModeCards(selected) {
  return `<nav class="dv-mode-grid" aria-label="During Visit experiences">${Object.entries(visitModes).map(([id,mode])=>`<button type="button" class="dv-mode-card" data-act="dv-mode" data-value="${id}" aria-pressed="${id===selected}"><span class="dv-icon">${visitIcon(mode.icon)}</span><strong>${mode.title}</strong><span class="dv-quote">${mode.quote}</span><small>${mode.detail}</small><span class="dv-mode-link">${id===selected?'Selected':arrow('Choose '+mode.title)}</span></button>`).join('')}</nav>`;
}

function visitModeNav(mode) {
  return `<nav class="dv-switch row" aria-label="Switch experience">${Object.entries(visitModes).map(([id,value])=>chip(value.title,'dv-mode',id,id===mode)).join('')}${chip('Journey Passport','dv-passport')}</nav>`;
}

function renderDuringVisit() {
  const mode=state.duringVisit?.mode??'';
  if (state.navFree || mapDemo || mode==='itinerary') return itineraryDuring();
  if (!mode) return `<div class="dv stack">${banner('During Visit','How would you like to explore?','Choose a way to spend your time at GEM. You can switch whenever you like.')}${visitModeCards(mode)}<div class="row">${chip('Journey Passport','dv-passport')}${state.plan.length?chip('Follow my itinerary','dv-mode','itinerary'):''}</div>${companion('Your itinerary, accessibility preferences and progress come with you.')}</div>`;
  const current=visitModes[mode];
  const ready=state.visited.length||visitCompletions().length;
  const tools=`<div class="row">${state.plan.length?chip('Follow my itinerary','dv-mode','itinerary'):''}${ready?chip('Finish visit','finish'):''}</div>`;
  const body=mode==='classic'?`<div class="dv-classic stack">${walkPanel()}${panel(`<h2>Visitor facilities</h2><p class="subtle">Select a facility to highlight its location in the map. The museum kiosk is a demonstration point.</p><div class="row">${[['demoKiosk','Museum kiosk (demo)'],['hallInfo','Information desk'],['hallRestroom','Restrooms'],['hallLift','Lift near Grand Stairs']].map(([id,label])=>chip(label,'dv-location',id)).join('')}</div>`,'stack')}</div>`:mode==='solo'?soloVisit():socialVisit();
  return `<div class="dv stack">${banner('During Visit',current.title,current.detail)}${visitModeNav(mode)}${visitStopTools()}<div class="layout dv-content"><div class="stack">${body}${tools}</div><aside class="stack">${visitProgressPanel()}${visitTwinPanel()}${companion(mode==='classic'?'Search for a place or open the circular discovery map to take a detour.':'Pick a challenge that fits the time and energy you have today.')}</aside></div></div>`;
}

function visitChallengeCard(id,mode,session='') {
  const {item,title,prompt,options,points}=visitChallenge(id);
  const done=visitCompletions().some(activity=>activity.id===id&&activity.mode===mode&&activity.session===session);
  const feedback=visitFeedback?.id===id&&visitFeedback?.mode===mode?visitFeedback.message:'';
  const canSpeak=state.previsit?.access?.audio&&'speechSynthesis' in window;
  return panel(`<div class="dv-heading"><div><p class="eyebrow">${html(item.name)} · ${options?'Question':'Discovery task'}</p><h3 id="dv-challenge-${id}" tabindex="-1">${html(title)}</h3></div><span class="tag">${done?'Completed':`+${points} points`}</span></div>
    <p>${html(prompt)}</p>
    ${done?'':options?`<div class="dv-options" role="group" aria-label="Answer ${html(title)}">${options.map((option,index)=>chip(html(option),'dv-answer',`${id}:${index}`)).join('')}</div>`:primary('Mark discovery complete','dv-answer',id)}
    ${feedback?`<p class="${done?'dv-success':'error'}">${html(feedback)}</p>`:''}
    <div class="row">${chip('Show on map','dv-location',id)}${canSpeak?chip('Read challenge aloud','dv-read',id):''}</div>`,'stack dv-challenge');
}

function soloVisit() {
  const visit=visitExperience();
  const ids=visit.soloIds;
  const done=visit.activities.filter(item=>item.mode==='solo');
  const remaining=ids.filter(id=>!done.some(item=>item.id===id)).length;
  return `${panel(`<div class="dv-heading"><h2>Your personal trail</h2><span class="tag">${remaining} remaining</span></div><progress aria-label="Solo challenges completed" value="${ids.length-remaining}" max="${Math.max(ids.length,1)}"></progress><p class="subtle">${ids.length?remaining?`${ids.length-remaining} of ${ids.length} complete · ${visitChallengePoints(done)} solo points`:'Trail complete. Your discoveries are saved in your Journey Passport.':'There are no challenges matching your current access preferences.'}</p>`,'stack')}${ids.map(id=>visitChallengeCard(id,'solo')).join('')}`;
}

function activeVisitSession() { const visit=visitExperience();return visit.sessions[visit.session]; }

function socialVisit() {
  const session=activeVisitSession();
  const intro=panel(`<h2>Play with others</h2><p class="subtle">Demo on this device. Nearby players, shared codes and competition scores are simulated.</p>
    ${session?'':`<div class="row">${primary('Create a game session','dv-create')}${chip('Try nearby demo players','dv-nearby')}</div>`}
    <details${session?'':' open'}><summary>${session?'Switch or create session':'Join with a session code'}</summary>${session?primary('Create a game session','dv-create'):''}<form id="dv-join" class="stack"><label>Session code<input name="code" maxlength="8" required pattern="[A-Za-z0-9]{4,8}" placeholder="GEM2026" value="${session?'':'GEM2026'}"></label><button class="ghost" type="submit">Join session</button></form></details>`,'stack');
  if (!session) return intro;
  const done=visitCompletions().filter(item=>item.mode==='social'&&item.session===session.code);
  const members=[{name:state.account?.name??'You',count:done.length,you:true},...session.members.map((name,index)=>({name,count:Math.min(session.ids.length,index===0?1+Math.floor(done.length/2):Math.ceil(done.length/2))}))];
  members.sort((a,b)=>b.count-a.count);
  const completed=members.reduce((sum,member)=>sum+member.count,0);
  const total=session.ids.length*members.length;
  const shared=panel(`<div class="dv-heading"><h2>Session ${html(session.code)}</h2><span class="tag">${members.length} participants</span></div>
    <progress aria-label="Shared session progress" value="${completed}" max="${Math.max(1,total)}"></progress><p class="subtle">${completed} of ${total} participant challenges complete · ${done.length} of ${session.ids.length} by you</p>
    <h3>Leaderboard</h3><ol class="dv-activity-list dv-leaderboard">${members.map((member,index)=>`<li${member.you?' data-you="true"':''}><span class="dv-rank" aria-label="Rank ${members.findIndex(other=>other.count===member.count)+1}">${members.findIndex(other=>other.count===member.count)+1}</span><div><strong>${html(member.name)}${member.you&&member.name!=='You'?' · You':''}</strong><small>${member.you?'This device':'Simulated participant'} · ${member.count} complete</small></div><span>${member.count*15} pts</span></li>`).join('')}</ol>
    ${done.length===session.ids.length&&session.ids.length?'<p class="dv-success">You finished every challenge in this session.</p>':''}`,'stack');
  return `${shared}${session.ids.map(id=>visitChallengeCard(id,'social',session.code)).join('')}${intro}`;
}

function joinVisitSession(code) {
  if (view!==1 || state.duringVisit?.mode!=='social') return;
  code=String(code??'').trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(code)) return;
  const visit=visitExperience();
  if (!visit.sessions[code]) {
    const names=[...groupPreferences().map(member=>member.name),'Mariam','Omar','Leila'];
    const members=[...new Set(names)].filter(name=>name!==state.account?.name).slice(0,3);
    visit.sessions[code]={code,ids:visitChallengeIds(true),members};
  }
  visit.session=code;
  visitFeedback=null;
  status.textContent=`Session ${code} is open on this device.`;
  save();render('top');
}

function completeVisitChallenge(value) {
  const [id,choice]=value.split(':');
  const visit=visitExperience(),mode=visit.mode;
  if (!['solo','social'].includes(mode)) return;
  const session=mode==='social'?activeVisitSession():null;
  const code=session?.code??'';
  if (!(mode==='solo'?visit.soloIds:session?.ids)?.includes(id) || visit.activities.some(item=>item.id===id&&item.mode===mode&&item.session===code)) return;
  const challenge=visitChallenge(id);
  if (challenge.options && (choice===undefined||Number(choice)!==challenge.answer)) {
    visitFeedback={id,mode,message:'Try another answer. You can use the map for a clue.'};
  } else {
    visit.activities.push({id,mode,session:code,points:challenge.points});
    state.points+=challenge.points;
    visitFeedback={id,mode,message:`Challenge complete. You earned ${challenge.points} points.`};
  }
  status.textContent=visitFeedback.message;
  save();render(`#dv-challenge-${id}`);
}

function duringVisitAction(action,value) {
  if (action==='dv-passport') {
    passportBack=view;
    cancelWalkMotion();
    view=4;
    render('top');return;
  }
  if (action==='dv-back') {
    view=state.stage>=2?2:state.stage===1?1:passportBack===4?0:passportBack;
    render('top');return;
  }
  if (action==='dv-checkpoint' && pendingVisitCheckpoint && view===4) {
    navResetView();
    const name=gemNodes[pendingVisitCheckpoint].name;
    state.position=pendingVisitCheckpoint;state.previousPosition='';pendingVisitCheckpoint='';
    const url=new URL(location.href);url.searchParams.delete('checkpoint');
    try { history.replaceState(null,'',url); } catch {}
    status.textContent=`Checkpoint confirmed: ${name}.`;
    save();render('top');return;
  }
  if (action==='dv-continue' && state.stage===1) { view=1;render('top');return; }
  if (state.stage!==1 || ![1,4].includes(view)) return;
  if (action==='dv-mode' || action==='dv-location') {
    const mode=action==='dv-location'?'classic':value;
    if (mode && mode!=='itinerary' && !Object.hasOwn(visitModes,mode)) return;
    const visit=visitExperience();
    if (mode==='solo' && !visit.soloIds.length) visit.soloIds=visitChallengeIds();
    visit.mode=mode;
    if (mode==='itinerary') { state.navTarget='';state.navExit=false; }
    visitFeedback=null;
    navResetView();
    view=1;save();render('top');
    if (action==='dv-location') { selectAtlasPlace(value);main.querySelector('#marker-info')?.scrollIntoView({block:'nearest'}); }
    return;
  }
  if (action==='dv-create') { joinVisitSession(`G${newGroupCode().slice(0,6)}`);return; }
  if (action==='dv-nearby') { joinVisitSession('NEARBY');return; }
  if (action==='dv-answer') { completeVisitChallenge(value);return; }
  if (action==='dv-read' && 'speechSynthesis' in window) {
    const challenge=visitChallenge(value);
    if (challenge) { speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance([challenge.prompt,...(challenge.options??[])].join(' '))); }
  }
}
