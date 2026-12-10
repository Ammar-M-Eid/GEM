'use strict';

const visitModes = {
  classic:{title:'Active Route Map',quote:'I want to navigate and explore at my own pace.',detail:'Search galleries, follow active routes, or open the GEM reference blueprints.',icon:'pin'},
  solo:{title:'Solo Games',quote:'I want to choose a game and explore on my own.',detail:'Pick from three museum games, complete quests at checkpoints, and submit evidence.',icon:'spark'},
  social:{title:'Group Competition',quote:'I want to play and compete with others.',detail:'Choose a game, join a shared session, and submit quest evidence to climb the board.',icon:'group'}
};
const visitGames = {
  scarab:{
    id:'scarab',
    title:'Scarab Hunter',
    tagline:'Spot royal symbols, carvings, and fine craft details.',
    badge:'Scarab Hunter',
    stops:['atrium','craft','royal','merenptah','tutLifestyle']
  },
  horus:{
    id:'horus',
    title:'Eye of Horus',
    tagline:'Follow a discovery trail across galleries and connect map clues.',
    badge:'Eye of Horus',
    stops:['atrium','daily','stories','boatFirst','tutLifestyle']
  },
  guardian:{
    id:'guardian',
    title:'Guardian of Life',
    tagline:'Complete a themed journey of monuments, boats, and architecture.',
    badge:'Guardian of Life',
    stops:['plaza','hall','stair','daily','boatFirst']
  }
};
const visitQuiz = {
  atrium:{title:'Read the Grand Hall',prompt:'Where does the GEM visitor map mark the Colossal Statue of Ramesses II?',options:['Grand Hall','Khufu’s Boats Museum','Ticketing Building'],answer:0},
  boatFirst:{title:'Follow the Solar Boat',prompt:'Which destination would you select on the map to find the boat exhibits?',options:['Grand Staircase','Khufu’s Boats Museum','Obelisk Plaza'],answer:1},
  tutLifestyle:{title:'Find the Royal Galleries',prompt:'On which floor does the visitor map list the Tutankhamun Galleries?',options:['First floor','Second floor','Third floor'],answer:2}
};
const visitBadges = [
  {label:'First Evidence',icon:'spark',requirement:'Verify your first quest with evidence.',earned:activities=>activities.length>0},
  {label:'Scarab Hunter',icon:'eye',requirement:'Verify two Scarab Hunter quests.',earned:activities=>activities.filter(item=>item.game==='scarab').length>=2},
  {label:'Eye of Horus',icon:'pin',requirement:'Verify two Eye of Horus quests.',earned:activities=>activities.filter(item=>item.game==='horus').length>=2},
  {label:'Guardian of Life',icon:'group',requirement:'Verify two Guardian of Life quests.',earned:activities=>activities.filter(item=>item.game==='guardian').length>=2}
];
const checkpointParam = new URLSearchParams(location.search).get('checkpoint');
let pendingVisitCheckpoint=Object.hasOwn(gemNodes,checkpointParam)?checkpointParam:'';
let passportBack=0;
let visitFeedback=null;
const pendingEvidencePhotos=new Map();

function visitExperience() {
  const visit=state.duringVisit??={};
  visit.mode??='';
  visit.returnMode??='';
  visit.game=Object.hasOwn(visitGames,visit.game)?visit.game:'scarab';
  visit.soloIds??=[];
  visit.activities??=[];
  visit.session??='';
  visit.sessions??={};
  state.duringVisit=visit;
  return visit;
}
function isVerifiedActivity(item) {
  return item?.proof?.method==='demo-checkpoint-answer-and-evidence' || item?.proof?.method==='demo-checkpoint-plus-map-answer';
}
function visitCompletions() {
  return (Array.isArray(state.duringVisit?.activities)?state.duringVisit.activities:[]).filter(isVerifiedActivity);
}
function visitChallengePoints(activities=visitCompletions()) {
  return activities.filter(isVerifiedActivity).reduce((sum,item)=>sum+item.points,0);
}
function ageTailoredTask(task) {
  const age=state.previsit?.answers?.ageGroup;
  if (!task) return '';
  if (age==='under12') return `Junior explorer task: ${task}`;
  if (age==='teen') return `Investigate & compare: ${task}`;
  if (age==='mixed') return `Group prompt: ${task}`;
  return task;
}

function visitChallenge(catalogueId) {
  const item=stop(catalogueId);
  if (!item) return null;
  if (visitQuiz[catalogueId]) return {item,points:15,task:ageTailoredTask(item.quest),...visitQuiz[catalogueId]};
  const node=gemNodes[catalogueId];
  const levels=Object.entries(gemLayers);
  const answer=levels.findIndex(([id])=>id===node?.layer);
  if (answer<0) return null;
  return {
    item,points:15,title:`Look closer · ${item.name}`,task:ageTailoredTask(item.quest),
    prompt:`Use the prototype map label for ${item.name}. Which map level is it on?`,
    options:levels.map(([,layer])=>layer.label),answer
  };
}

function visitChallengeIds(team=false, gameId=visitExperience().game) {
  const game=visitGames[gameId]??visitGames.scarab;
  const answers=state.previsit?.answers;
  const interests=[...new Set([...selections(pickInterests()),...selections(answers?.motivation).flatMap(id=>motivationTags[id]??[])])];
  const members=team?groupPreferences():[];
  const teamInterests=[...new Set(members.flatMap(member=>selections(member.subjects)))];
  const priorities=new Set([...selections(state.must),...members.flatMap(member=>selections(member.must))]);
  const twin=new Set(egyptianTwins[state.twinRole]?.recommendations??[]);
  const gameStops=new Set(game.stops);
  const rank=item=>Number(gameStops.has(item.id))*35+Number(priorities.has(item.id))*18+Number(state.plan.includes(item.id))*12+Number(twin.has(item.id))*5+score(item,interests)+score(item,teamInterests);
  return catalog.filter(item=>item.quest && Boolean(visitChallenge(item.id)) && (!state.stepFree||item.access))
    .sort((a,b)=>rank(b)-rank(a)||(state.previsit?.access?.short?a.time-b.time:0))
    .slice(0,team?3:4).map(item=>item.id);
}

function gamePickerPanel(mode, sessionCode='') {
  const visit=visitExperience();
  const activeGame=visit.game;
  const completed=visitCompletions().filter(item=>item.mode===mode && item.session===sessionCode);
  return panel(`<div class="dv-heading"><div><p class="eyebrow">Choose your game</p><h2>Three GEM adventures</h2></div><span class="tag">${html(visitGames[activeGame].title)}</span></div>
    <p class="subtle">Pick a game to switch your active quests. Every quest requires checkpoint confirmation, a map answer, and your own evidence (a note or photo).</p>
    <div class="game-picker" role="group" aria-label="Choose a museum game">${Object.values(visitGames).map(game=>{
      const ids=visitChallengeIds(mode==='social',game.id);
      const count=completed.filter(item=>item.game===game.id).length;
      return `<button type="button" class="game-card" data-act="dv-game" data-value="${game.id}" aria-pressed="${activeGame===game.id}">
        <strong>${html(game.title)}</strong>
        <small>${html(game.tagline)}</small>
        <span class="tag">${count}/${ids.length} verified</span>
      </button>`;
    }).join('')}</div>`,'stack');
}

function visitProgressPanel(activities=visitCompletions()) {
  activities=activities.filter(isVerifiedActivity);
  const badges=visitBadges.filter(badge=>badge.earned(activities));
  return panel(`<div class="dv-heading"><h2>Explore progress</h2><span class="tag">${visitChallengePoints(activities)} challenge points</span></div>
    ${activities.length?`<ul class="dv-activity-list">${activities.map(activity=>{
      const gameLabel=visitGames[activity.game]?.title??'GEM Quest';
      const proofNote=activity.proof?.note?` · Note: “${html(activity.proof.note.slice(0,70))}${activity.proof.note.length>70?'…':''}”`:'';
      const photoTag=activity.proof?.photoName?` · Photo: ${html(activity.proof.photoName)}`:'';
      return `<li><div><strong>${html(visitChallenge(activity.id)?.title??activity.id)}</strong><small>${html(gameLabel)} · Verified at ${html(stop(activity.id)?.name)}${proofNote}${photoTag}</small></div><span>+${activity.points}</span></li>`;
    }).join('')}</ul>`:'<p class="subtle">Verified quests with evidence will appear here.</p>'}
    <details class="dv-achievements"><summary>Achievements · ${badges.length} earned</summary><div class="dv-badges">${visitBadges.map(badge=>`<div data-earned="${badges.includes(badge)}">${visitIcon(badge.icon)}<span><strong>${badge.label}</strong><small>${badges.includes(badge)?'Earned':badge.requirement}</small></span></div>`).join('')}</div></details>`,'stack dv-progress');
}

function journeyPassport() {
  const finished=state.stage>=2;
  const saved=finished?state.history.at(-1):null;
  const activities=saved?.activities??visitCompletions();
  const group=groupPreferences();
  const visits=saved?.visited??state.visited;
  const completedStops=state.plan.filter(id=>visits.includes(id)).length;
  const where=pendingVisitCheckpoint?gemNodes[pendingVisitCheckpoint]:null;
  const beforeVisit=state.stage===0;
  const canEnter=beforeVisit?Boolean(state.plan.length):!finished&&!state.navFree;
  const backLabel=finished?'Open visit journal':beforeVisit?'Back to planning':state.navFree?'Return to navigation':'';
  return `<div class="dv">${banner('Your GEM visit','Journey Passport',state.account?.name?`Welcome, ${html(state.account.name)}. Find your plan, persona, and verified quests here.`:'Find your plan, persona, and verified quests here.')}
  <div class="layout"><div class="stack">
    ${where?panel(`<h2>Confirm your location</h2><p>The checkpoint link points to <strong>${html(where.name)}</strong>. Confirm when you’re at the sign or landmark.</p>${primary('Confirm this checkpoint','dv-checkpoint')}`,'stack'):''}
    ${state.profile?`<div class="profile-summary"><span class="visit-card-icon">${visitIcon('eye')}</span><div><p class="eyebrow">Visitor persona</p><h3>${html(state.profile)}</h3><p class="subtle">${html(personaDescriptions[state.profile]??'Personalized museum trail')}</p></div></div>`:''}
    ${panel(`<div class="dv-heading"><h2>${finished?'Visit summary':'Your itinerary'}</h2>${state.plan.length?`<span class="tag">${visitTimeLabel()}</span>`:''}</div>
     ${state.plan.length?`<div class="passport-route-progress"><div class="passport-progress-copy"><strong>${completedStops} of ${state.plan.length} stops visited</strong><span>${completedStops===state.plan.length?'Take your time; your trail is complete.':'Your route stays yours. Skip or pause whenever you like.'}</span></div><progress value="${completedStops}" max="${state.plan.length}" aria-label="${completedStops} of ${state.plan.length} planned stops visited"></progress></div>
     <ol class="dv-activity-list passport-stop-list">${state.plan.map((id,index)=>{const item=stop(id);return `<li><span class="passport-stop-number" aria-hidden="true">${index+1}</span><img src="${images+item.image}" alt="" loading="lazy"><div class="passport-stop-copy"><strong>${html(item.name)}</strong><small>${html(item.area)} · ${visitDuration(item,state.previsit?.pace)} min visit</small><small>${visits.includes(id)?'Visited':'Planned stop'}</small></div>${state.stage===1&&!finished?chip('Show on map','dv-location',id):`<span class="tag">${visits.includes(id)?'Visited':'Planned'}</span>`}</li>`;}).join('')}</ol>`:'<p class="subtle">Build an itinerary to personalize your During Visit experience.</p>'}
    ${group.length?`<p class="subtle">Group members · ${html(group.map(member=>member.name).join(', '))}</p>`:''}
    ${state.position&&!finished?`<p class="subtle">Current checkpoint · ${html(gemNodes[state.position]?.name)}</p>`:''}
    <div class="row">${canEnter?primary(arrow(beforeVisit?'Begin my visit':'Continue my visit'),beforeVisit?'activate':'dv-continue'):''}${state.stage===1&&!state.visitDemo?.active?chip('Add a stop','story-add'):''}${backLabel?chip(backLabel,'dv-back'):''}</div>`,'stack')}
    ${visitProgressPanel(activities)}
  </div><aside class="stack">${companion('I keep track of your itinerary and guide the simulated visit.')}</aside></div></div>`;
}

function visitTwinPanel(finished=false) {
  return '';
}

function visitModeCards(selected) {
  return `<nav class="dv-mode-grid" aria-label="During Visit experiences">${Object.entries(visitModes).map(([id,mode])=>`<button type="button" class="dv-mode-card" data-act="dv-mode" data-value="${id}" aria-pressed="${id===selected}"><span class="dv-icon">${visitIcon(mode.icon)}</span><strong>${mode.title}</strong><span class="dv-quote">${mode.quote}</span><small>${mode.detail}</small><span class="dv-mode-link">${id===selected?'Selected':arrow('Choose '+mode.title)}</span></button>`).join('')}</nav>`;
}

function visitModeNav(mode) {
  return `<div class="dv-switch row"><span class="tag">${html(visitModes[mode]?.title??'During Visit')}</span><details class="dv-mode-menu"><summary>Change experience</summary><div class="row" role="group" aria-label="Choose a During Visit experience">${Object.entries(visitModes).filter(([id])=>id!==mode).map(([id,value])=>chip(value.title,'dv-mode',id)).join('')}</div></details>${chip('Blueprints','walk-blueprints')}${chip('Journey Passport','dv-passport')}</div>`;
}

function renderDuringVisit() {
  const mode=state.duringVisit?.mode??'';
  if (state.navFree || mapDemo || mode==='itinerary') return itineraryDuring();
  if (!mode) return `<div class="dv stack">${banner('During Visit','How would you like to explore?','Choose navigation or one of the game modes. You can switch anytime.')}${visitModeCards(mode)}<div class="row">${chip('Journey Passport','dv-passport')}${chip('Open blueprints','walk-blueprints')}${state.plan.length?chip('Follow my itinerary','dv-mode','itinerary'):''}</div>${companion('Your itinerary, persona, accessibility preferences, and verified quest evidence stay with you.')}</div>`;
  const current=visitModes[mode];
  const ready=state.visited.length||visitCompletions().length;
  const tools=`<div class="row">${state.plan.length?chip('Follow my itinerary','dv-mode','itinerary'):''}${ready?chip('Finish visit','finish'):''}</div>`;
  const body=mode==='classic'?`<div class="dv-classic stack">${walkPanel()}${panel(`<h2>Visitor facilities</h2><p class="subtle">Select a facility to highlight its location on the active route map.</p><div class="row">${[['demoKiosk','Museum kiosk (demo)'],['hallInfo','Information desk'],['hallRestroom','Restrooms'],['hallLift','Lift near Grand Stairs']].map(([id,label])=>chip(label,'dv-location',id)).join('')}</div>`,'stack')}</div>`:mode==='solo'?soloVisit():socialVisit();
  return `<div class="dv stack">${banner('During Visit',current.title,current.detail)}${visitModeNav(mode)}${visitStopTools()}<div class="layout dv-content"><div class="stack">${body}${tools}</div><aside class="stack">${visitProgressPanel()}${companion(mode==='classic'?'Use the active route map for path interactions, or open Blueprints for the supplied GEM reference plans.':'Choose one of the three games, reach a stop checkpoint, and submit your evidence to verify each quest.')}</aside></div></div>`;
}

function evidenceKey(mode, id, game, session='') {
  return `${mode}:${game}:${session}:${id}`;
}

function visitChallengeCard(id,mode,session='',gameId=visitExperience().game) {
  const challenge=visitChallenge(id);
  if (!challenge) return '';
  const {item,title,prompt,options,points}=challenge;
  const game=visitGames[gameId]??visitGames.scarab;
  const activity=visitCompletions().find(entry=>entry.id===id&&entry.mode===mode&&entry.session===session&&(entry.game===gameId||!entry.game));
  const done=Boolean(activity);
  const reached=state.position===id&&state.visited.includes(id);
  const feedback=visitFeedback?.id===id&&visitFeedback?.mode===mode?visitFeedback.message:'';
  const canSpeak=state.previsit?.access?.audio&&'speechSynthesis' in window;
  const key=evidenceKey(mode,id,gameId,session);
  const pendingPhoto=pendingEvidencePhotos.get(key);
  const verifiedDetails=done?`<div class="dv-success"><p>Verified at ${html(item.name)} · +${points} points.</p>
    ${activity.proof?.note?`<p class="subtle"><strong>Your observation:</strong> ${html(activity.proof.note)}</p>`:''}
    ${activity.proof?.photoDataUrl?`<p><img src="${activity.proof.photoDataUrl}" alt="Submitted quest evidence photo" style="max-width:140px;border-radius:8px;margin-top:6px"></p>`:activity.proof?.photoName?`<p class="subtle"><strong>Photo attached:</strong> ${html(activity.proof.photoName)}</p>`:''}
  </div>`:'';
  return panel(`<div class="dv-heading"><div><p class="eyebrow">${html(game.title)} · ${html(item.name)} · ${done?'Verified':'Checkpoint + evidence'}</p><h3 id="dv-challenge-${id}" tabindex="-1">${html(title)}</h3></div><span class="tag">${done?'Verified':`+${points} pts`}</span></div>
    ${done?verifiedDetails:!reached?`<p class="subtle">Reach this stop and confirm its checkpoint first. Once arrived, answer the map check and submit your evidence.</p><div class="row">${primary('Navigate to this stop','dv-location',id)}${chip('Confirm demo checkpoint here','dv-arrive',id)}</div>`:`
      <p>${html(challenge.task??'')}</p>
      <form class="evidence-form" data-dv-evidence-form data-id="${html(id)}" data-mode="${html(mode)}" data-session="${html(session)}" data-game="${html(gameId)}">
        <fieldset class="stack">
          <legend class="label">1. Map check: ${html(prompt)}</legend>
          <div class="dv-options">${options.map((option,index)=>`<label class="check"><input type="radio" name="choice" value="${index}" required><span>${html(option)}</span></label>`).join('')}</div>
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
    ${feedback&&!done?`<p class="error">${html(feedback)}</p>`:''}
    ${canSpeak&&!done?`<details class="dv-audio-help"><summary>Audio help</summary>${chip('Read challenge aloud','dv-read',id)}</details>`:''}`,'stack dv-challenge');
}

function soloVisit() {
  const visit=visitExperience();
  const gameId=visit.game;
  const ids=visitChallengeIds(false,gameId);
  visit.soloIds=ids;
  const done=visitCompletions().filter(item=>item.mode==='solo'&&(item.game===gameId||!item.game));
  const remainingIds=ids.filter(id=>!done.some(item=>item.id===id));
  const remaining=remainingIds.length;
  const next=remainingIds[0];
  return `${gamePickerPanel('solo')}
    ${panel(`<div class="dv-heading"><h2>${html(visitGames[gameId].title)} trail</h2><span class="tag">${remaining} remaining</span></div><progress aria-label="Solo quests completed" value="${ids.length-remaining}" max="${Math.max(ids.length,1)}"></progress><p class="subtle">${ids.length?remaining?`${ids.length-remaining} of ${ids.length} verified with evidence · ${visitChallengePoints(done)} pts`:'Game complete. Your verified quests and evidence are saved in your Journey Passport.':'There are no quests matching your current access preferences.'}</p>`,'stack')}
    ${next?visitChallengeCard(next,'solo','',gameId):''}
    ${remainingIds.length>1?`<details class="dv-other-challenges"><summary>Other ${html(visitGames[gameId].title)} quests · ${remainingIds.length-1}</summary>${remainingIds.slice(1).map(id=>visitChallengeCard(id,'solo','',gameId)).join('')}</details>`:''}`;
}

function activeVisitSession() { const visit=visitExperience();return visit.sessions[visit.session]; }

function socialVisit() {
  const visit=visitExperience();
  const gameId=visit.game;
  const session=activeVisitSession();
  const intro=panel(`<h2>Play with others</h2><p class="subtle">Demo on this device. Nearby players, shared codes and competition scores are simulated.</p>
    ${session?'':`<div class="row">${primary('Create a game session','dv-create')}${chip('Try nearby demo players','dv-nearby')}</div>`}
    <details${session?'':' open'}><summary>${session?'Switch or create session':'Join with a session code'}</summary>${session?primary('Create a game session','dv-create'):''}<form id="dv-join" class="stack"><label>Session code<input name="code" maxlength="8" required pattern="[A-Za-z0-9]{4,8}" placeholder="GEM2026" value="${session?'':'GEM2026'}"></label><button class="ghost" type="submit">Join session</button></form></details>`,'stack');
  if (!session) return `${gamePickerPanel('social')}${intro}`;
  const sessionIds=visitChallengeIds(true,gameId);
  session.ids=sessionIds;
  const done=visitCompletions().filter(item=>item.mode==='social'&&item.session===session.code&&(item.game===gameId||!item.game));
  const members=[{name:state.account?.name??'You',count:done.length,you:true},...session.members.map((name,index)=>({name,count:Math.min(sessionIds.length,index===0?1+Math.floor(done.length/2):Math.ceil(done.length/2))}))];
  members.sort((a,b)=>b.count-a.count);
  const completed=members.reduce((sum,member)=>sum+member.count,0);
  const total=sessionIds.length*members.length;
  const shared=panel(`<div class="dv-heading"><h2>Session ${html(session.code)} · ${html(visitGames[gameId].title)}</h2><span class="tag">${members.length} participants</span></div>
    <progress aria-label="Shared session progress" value="${completed}" max="${Math.max(1,total)}"></progress><p class="subtle">${completed} of ${total} participant quests complete · ${done.length} of ${sessionIds.length} verified by you</p>
    <h3>Leaderboard</h3><ol class="dv-activity-list dv-leaderboard">${members.map((member)=>`<li${member.you?' data-you="true"':''}><span class="dv-rank" aria-label="Rank ${members.findIndex(other=>other.count===member.count)+1}">${members.findIndex(other=>other.count===member.count)+1}</span><div><strong>${html(member.name)}${member.you&&member.name!=='You'?' · You':''}</strong><small>${member.you?'This device':'Simulated participant'} · ${member.count} verified</small></div><span>${member.count*15} pts</span></li>`).join('')}</ol>
    ${done.length===sessionIds.length&&sessionIds.length?'<p class="dv-success">You verified every quest in this game session.</p>':''}`,'stack');
  const next=sessionIds.find(id=>!done.some(activity=>activity.id===id));
  const rest=sessionIds.filter(id=>id!==next&&!done.some(activity=>activity.id===id));
  return `${gamePickerPanel('social',session.code)}${shared}${next?visitChallengeCard(next,'social',session.code,gameId):''}${rest.length?`<details class="dv-other-challenges"><summary>Other session quests · ${rest.length}</summary>${rest.map(id=>visitChallengeCard(id,'social',session.code,gameId)).join('')}</details>`:''}${intro}`;
}

function joinVisitSession(code) {
  if (view!==1 || state.duringVisit?.mode!=='social') return;
  code=String(code??'').trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(code)) return;
  const visit=visitExperience();
  if (!visit.sessions[code]) {
    const names=[...groupPreferences().map(member=>member.name),'Mariam','Omar','Leila'];
    const members=[...new Set(names)].filter(name=>name!==state.account?.name).slice(0,3);
    visit.sessions[code]={code,ids:visitChallengeIds(true,visit.game),members};
  }
  visit.session=code;
  visitFeedback=null;
  status.textContent=`Session ${code} is open on this device.`;
  save();render('top');
}

function readEvidencePhoto(file, key) {
  if (!file || !file.type.startsWith('image/')) {
    pendingEvidencePhotos.delete(key);
    return;
  }
  const reader=new FileReader();
  reader.onload=()=>{
    const img=new Image();
    img.onload=()=>{
      const maxEdge=240;
      const scale=Math.min(1,maxEdge/Math.max(img.width,img.height,1));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(img.width*scale));
      canvas.height=Math.max(1,Math.round(img.height*scale));
      const ctx=canvas.getContext('2d');
      ctx?.drawImage(img,0,0,canvas.width,canvas.height);
      let dataUrl='';
      try { dataUrl=canvas.toDataURL('image/jpeg',0.72); } catch {}
      pendingEvidencePhotos.set(key,{name:file.name,dataUrl});
      status.textContent=`Photo evidence attached: ${file.name}`;
    };
    img.onerror=()=>{ pendingEvidencePhotos.set(key,{name:file.name,dataUrl:''}); };
    img.src=String(reader.result);
  };
  reader.readAsDataURL(file);
}

function submitQuestEvidence(form) {
  const {id,mode,session='',game='scarab'}=form.dataset;
  const data=new FormData(form);
  const choice=data.get('choice');
  const note=String(data.get('note')??'').trim();
  const key=evidenceKey(mode,id,game,session);
  const photo=pendingEvidencePhotos.get(key);
  const fileInput=form.querySelector('input[type="file"]');
  const fileName=photo?.name || fileInput?.files?.[0]?.name || '';
  const challenge=visitChallenge(id);
  if (!challenge) return;
  if (state.position!==id||!state.visited.includes(id)) {
    visitFeedback={id,mode,message:`Confirm the ${stop(id).name} checkpoint before submitting evidence.`};
    status.textContent=visitFeedback.message;
    render(`#dv-challenge-${id}`);
    return;
  }
  if (choice===null || Number(choice)!==challenge.answer) {
    visitFeedback={id,mode,message:'That map answer does not match. Check the Active Route Map and try again.'};
    status.textContent=visitFeedback.message;
    render(`#dv-challenge-${id}`);
    return;
  }
  if (note.length<10 && !fileName) {
    visitFeedback={id,mode,message:'Please provide evidence: write a short observation (at least 10 characters) or attach a photo.'};
    status.textContent=visitFeedback.message;
    render(`#dv-challenge-${id}`);
    return;
  }
  const verifiedAt=new Date().toISOString();
  const proof={
    checkpoint:id,game,responseIndex:Number(choice),note,
    photoName:fileName,photoDataUrl:photo?.dataUrl??'',
    method:'demo-checkpoint-answer-and-evidence',verifiedAt
  };
  if (mode==='itinerary') {
    if (!state.quests.includes(id)) {
      state.quests.push(id);
      state.questProofs??={};
      state.questProofs[id]=proof;
      state.points+=challenge.points;
    }
  } else {
    const visit=visitExperience();
    const exists=visitCompletions().some(item=>item.id===id&&item.mode===mode&&item.session===session&&(item.game===game||!item.game));
    if (!exists) {
      visit.activities.push({id,mode,game,session,points:challenge.points,verifiedAt,proof});
      state.points+=challenge.points;
    }
  }
  pendingEvidencePhotos.delete(key);
  visitFeedback={id,mode,message:`Quest verified with evidence at ${stop(id).name}. +${challenge.points} points.`};
  status.textContent=visitFeedback.message;
  save();
  render(mode==='itinerary'?'[data-act="visit"], [data-act="finish"]':`#dv-challenge-${id}`);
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
    state.position=pendingVisitCheckpoint;state.positionSource='checkpoint';state.previousPosition='';pendingVisitCheckpoint='';
    const url=new URL(location.href);url.searchParams.delete('checkpoint');
    try { history.replaceState(null,'',url); } catch {}
    status.textContent=`Checkpoint confirmed: ${name}.`;
    save();render('top');return;
  }
  if (action==='dv-continue' && state.stage===1) { view=1;render('top');return; }
  if (state.stage!==1 || ![1,4].includes(view)) return;
  if (action==='dv-game') {
    if (!Object.hasOwn(visitGames,value)) return;
    const visit=visitExperience();
    visit.game=value;
    visit.soloIds=visitChallengeIds(false,value);
    visitFeedback=null;
    status.textContent=`Switched game to ${visitGames[value].title}.`;
    save();render(`[data-act="dv-game"][data-value="${value}"]`);return;
  }
  if (action==='dv-arrive') {
    if (!stop(value)) return;
    state.position=value;
    state.previousPosition='';
    if (!state.visited.includes(value)) {
      state.visited.push(value);
      state.points+=10;
    }
    visitFeedback=null;
    status.textContent=`Demo checkpoint confirmed at ${stop(value).name}. You can now verify this quest with evidence.`;
    save();render(`#dv-challenge-${value}`);return;
  }
  if (action==='dv-mode' || action==='dv-location') {
    const mode=action==='dv-location'?'classic':value;
    if (mode && mode!=='itinerary' && !Object.hasOwn(visitModes,mode)) return;
    const visit=visitExperience();
    if (action==='dv-location') {
      if (visit.mode&&visit.mode!=='classic') visit.returnMode=visit.mode;
    } else visit.returnMode='';
    if (mode==='solo') visit.soloIds=visitChallengeIds(false,visit.game);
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
  if (action==='dv-read' && 'speechSynthesis' in window) {
    const challenge=visitChallenge(value);
    if (challenge) { speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance([challenge.prompt,...(challenge.options??[])].join(' '))); }
  }
}
