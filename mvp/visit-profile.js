'use strict';

function questRewardsPanel() {
  const past=state.history.flatMap(visit=>visit.activities??[]);
  const activities=[...past,...(state.stage===1?visitCompletions():[])].filter(isVerifiedActivity);
  if (!activities.length) return '';
  const caveCount=new Set(activities.filter(item=>item.game==='caves').map(item=>item.id).filter(id=>Object.hasOwn(caveTrail,id))).size;
  const complete=caveCount===Object.keys(caveTrail).length;
  return panel(`<div class="section-head"><h2>Quest rewards</h2><span class="tag">${visitChallengePoints(activities)} quest points</span></div>
    <div class="row"><span class="tag">Field Notes badge earned</span>${complete?'<span class="tag">Tomb Detective badge earned</span>':''}</div>
    ${caveCount&&!complete?`<p class="subtle">Tomb Detective badge: ${caveCount}/3 exhibits explored.</p>`:''}
    <p class="subtle">Digital achievements saved in Profile.</p>`,'stack quest-rewards');
}
function feedbackPanel(visit) {
  const feedback=visit?.feedback;
  const labels=['Very poor','Poor','Okay','Good','Excellent'];
  return panel(`<h2 id="visit-feedback" tabindex="-1">How was your visit?</h2>
    <form id="feedback-form" class="stack">
      <fieldset class="rating-field"><legend>Overall rating</legend><div class="rating-options">${labels.map((label,index)=>
        `<label><input type="radio" name="rating" value="${index+1}" required ${feedback?.rating===index+1?'checked':''}><span><b>${index+1}</b>${label}</span></label>`).join('')}</div></fieldset>
      <label>Anything we could improve? <span class="subtle">(optional)</span><textarea name="comments" rows="2" maxlength="300">${html(feedback?.comments)}</textarea></label>
      <div class="row"><button type="submit" class="button">${feedback?'Update feedback':'Save feedback'}</button>${feedback?'<strong class="feedback-saved" role="status">Feedback saved</strong>':''}</div>
    </form>`,'stack');
}

function savedNextVisit() {
  const plan=state.nextVisit;
  if (!plan?.ids?.some(id=>stop(id))) return null;
  return {...plan,ids:plan.ids.filter(id=>stop(id))};
}
function nextVisitTime({ids,pace,stepFree}) {
  let previous=state.arrival;
  let total=0;
  for (const id of ids) {
    const item=stop(id);
    if (stepFree&&!item.access) return Infinity;
    total+=gemWalk(previous,id,{stepFree}).minutes+visitDuration(item,pace);
    previous=id;
  }
  return ids.length?total+gemExitWalk(previous,{stepFree}).minutes:0;
}
function estimateCopy(plan) {
  if (!plan.ids.length) return 'Select one or more stops.';
  const estimate=nextVisitTime(plan);
  if (!Number.isFinite(estimate)) return 'One or more selected stops cannot be reached with those route preferences.';
  const time=`Estimated total: ${estimate} minutes, including walking and exit.`;
  return estimate>plan.minutes?`${time} That’s ${estimate-plan.minutes} minutes over your time budget.`:time;
}
function updateNextVisitEstimate(form) {
  const fields=new FormData(form);
  const plan={ids:fields.getAll('stops'),pace:fields.get('pace'),stepFree:fields.has('stepFree'),minutes:Number(fields.get('minutes'))};
  form.querySelector('#next-visit-estimate').textContent=estimateCopy(plan);
}
function nextVisitCard() {
  const plan=savedNextVisit();
  if (!plan) return panel(`<h2>Next visit</h2><p>Pick places you want to see when you come back.</p>${primary('Plan my next visit','next')}`,'stack');
  return panel(`<div class="section-head"><h2>Next visit</h2><span class="tag">Saved in Profile</span></div>
    <p>${plan.date?`${html(new Intl.DateTimeFormat('en',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(plan.date+'T00:00:00Z')))} · `:''}${plan.minutes} minutes${plan.stepFree?' · Step-free':''}</p>
    <p class="subtle">${estimateCopy(plan)}</p>
    <ol class="route">${plan.ids.map((id,index)=>`<li><span class="stop-index">${index+1}</span><div><strong>${html(stop(id).name)}</strong><small>${html(stop(id).area)}</small></div></li>`).join('')}</ol>
    <div class="row">${state.stage!==1?primary('Start this visit','return-start'):''}${chip('Edit next visit','next')}</div>`,'stack');
}
function returnVisitEditor() {
  const saved=savedNextVisit();
  const recommended=nextPlan();
  const selected=saved?.ids??recommended;
  const minutes=saved?.minutes??Math.min(480,Math.max(15,state.minutes??120));
  const unvisited=new Set(recommended);
  const options=[...catalog].sort((a,b)=>Number(selected.includes(b.id))-Number(selected.includes(a.id))||Number(unvisited.has(b.id))-Number(unvisited.has(a.id)));
  return `${banner('Profile','Plan your next visit','Choose stops to revisit or discover, then keep the plan for another day.')}
    ${panel(`<form id="next-visit-form" class="stack">
      <div class="form-grid"><label>Visit date <span class="subtle">(optional)</span><input type="date" name="date" value="${html(saved?.date)}"></label>
      <label>Available time (minutes)<input type="number" name="minutes" required min="15" max="480" value="${minutes}"></label>
      <label>Pace<select name="pace"><option value="balanced">Balanced</option><option value="relaxed" ${(saved?.pace??state.previsit?.pace)==='relaxed'?'selected':''}>Unhurried</option></select></label></div>
      <label class="check"><input type="checkbox" name="stepFree" ${(saved?.stepFree??state.stepFree)?'checked':''}> Step-free route</label>
      <fieldset class="stack"><legend>Choose stops</legend><div class="next-stop-options">${options.map(item=>`<label class="check" data-next-option><input type="checkbox" name="stops" value="${item.id}" ${selected.includes(item.id)?'checked':''}><span><strong>${html(item.name)}</strong><small>${html(item.area)} · ${item.time} min</small></span></label>`).join('')}</div></fieldset>
      <p id="next-visit-estimate" class="subtle" aria-live="polite">${estimateCopy({ids:selected,minutes,stepFree:saved?.stepFree??state.stepFree,pace:saved?.pace??state.previsit?.pace})}</p>
      <p id="next-visit-message"  role="status" class="subtle"></p>
      <div class="row"><button class="button" type="submit">Save to my profile</button>${chip('Cancel','quick-nav','passport')}</div>
    </form>`,'stack next-visit-editor')}`;
}
function saveNextVisit(form) {
  const fields=new FormData(form);
  const date=String(fields.get('date')||'');
  const ids=[...new Set(fields.getAll('stops'))].filter(id=>stop(id));
  const minutes=Number(fields.get('minutes'));
  const stepFree=fields.has('stepFree');
  const message=form.querySelector('#next-visit-message');
  if (!ids.length) { message.textContent='Choose at least one stop.';return; }
  if (stepFree&&ids.some(id=>!stop(id).access)) {
    message.textContent='Remove the Grand Staircase or switch off step-free routing.';
    return;
  }
  const previous=state.nextVisit;
  state.nextVisit={ids,minutes,stepFree,date,pace:fields.get('pace')==='relaxed'?'relaxed':'balanced'};
  if (!save()) { state.nextVisit=previous;message.textContent='Storage is unavailable. Your changes are still in this form.';return; }
  view=4;
  status.textContent='Next visit saved to your profile.';
  render('top');
}
function startSavedNextVisit() {
  const plan=savedNextVisit();
  if (!plan||state.stage===1) return;
  state.nextVisit=null;
  const draft=visitDraft();
  Object.assign(draft,{pace:plan.pace,saved:true,showPlan:true,editing:false,plans:null});
  Object.assign(state,{plan:plan.ids,minutes:plan.minutes,stepFree:plan.stepFree,must:[],restBreak:false,completedVisit:null,
    position:'',positionSource:'',preGroupCode:'',previsit: draft});
  beginVisit();
}
