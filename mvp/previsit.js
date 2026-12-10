'use strict';

const requestControls={
  minutes:{question:'How much time do you have at GEM?',hint:'Enter a time if you have one. You can also leave your visit open-ended.',icon:'clock',
    actions:()=>[['60','1 hour'],['120','2 hours'],['180','3 hours'],['open','No fixed time']]},
  must:{question:'Which attractions are must-sees?',hint:'Pick any stops you want me to protect first. I’ll show you if they won’t all fit.',icon:'pin',multiple:true,
    actions:()=>[['','No must-see yet','Show me what fits'],...catalog.map(item=>[item.id,item.name,item.area,['boatFirst','tutLifestyle'].includes(item.id)?'':item.image])]},
  subjects:{question:'What would you like to discover?',hint:'Choose the subjects or objects that make you curious.',icon:'spark',multiple:true,actions:()=>[...previsitSubjects,['','Surprise me','Give me a broad mix']]},
  motivation:{question:'What brings you to GEM today?',hint:'Pick the reasons that fit today. I’ll make room for a mix.',icon:'eye',multiple:true,actions:()=>previsitMotivations},
  group:{question:'Who are you visiting with?',hint:'Select everyone coming with you, or choose Solo if it’s just you.',icon:'group',multiple:true,exclusive:'solo',actions:()=>previsitGroups}
};
const previsitFields=Object.keys(requestControls);
const accessOptions=[['wheel','Wheelchair access'],['short','Reduced walking'],['audio','Audio assistance'],['large','Larger text']];
const visitIcons={
 clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
 pin:'<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
 spark:'<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>',
 eye:'<path d="M2 12c4-6 8-7 10-7s6 1 10 7c-4 6-8 7-10 7s-6-1-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 group:'<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6m1 3a4 4 0 0 1 3 4v1"/>'
};
function visitIcon(name) { return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${visitIcons[name]}</svg>`; }

function visitDraft() {
  state.previsit ??= {step:0,answers:{},access:{wheel:state.stepFree},editing:false,plans:null,active:'best'};
  return state.previsit;
}
function applyVisitText() {
  main.classList.toggle('visit-large-text',Boolean(state.previsit?.access?.large));
}
function currentVisitQuestion() {
  const draft=visitDraft();
  return [draft,previsitFields[draft.step],requestControls[previsitFields[draft.step]]];
}
function validVisitMinutes(value) { return /^\d+$/.test(value??'')&&Number.isSafeInteger(Number(value))&&Number(value)>0; }
function setVisitMinutes(input) {
  const draft=visitDraft();
  if (validVisitMinutes(input.value)) draft.answers.minutes=input.value;
  else delete draft.answers.minutes;
  const ready=draft.answers.minutes!==undefined;
  const hint=main.querySelector('#visit-time-hint');
  const invalid=input.validity.badInput||Boolean(input.value&&!ready);
  hint.textContent=invalid?'Enter a whole number greater than zero.':'Include time for visits, walking and getting to an exit.';
  input.setAttribute('aria-invalid',String(invalid));
  main.querySelector('[data-act="pre-next"]').disabled=!ready;
  for (const button of main.querySelectorAll('[data-act="pre-select"]')) button.setAttribute('aria-pressed',String(button.dataset.value===draft.answers.minutes));
  save();
}
function previsitScreen() {
  const [draft,key,question]=currentVisitQuestion();
  const answered=draft.answers[key];
  const step=draft.step+1;
  return `<section class="visit-wizard" aria-labelledby="visit-question">
    <div class="visit-wizard-top"><div class="visit-progress" aria-label="Question ${step} of 5"><span>Question ${step} of 5</span><progress value="${step}" max="5" aria-label="Planning progress"></progress></div>
    ${chip('Accessibility','pre-access')}</div>
    <div class="visit-question-body" data-question="${key}">
      <div class="visit-heru"><img src="${images}guide-falcon.webp" alt=""><div><strong>Heru</strong><p>${question.hint}</p></div></div>
      <h1 id="visit-question" tabindex="-1">${question.question}</h1>
      ${question.multiple?'<p class="subtle">Select all that apply.</p>':''}
      ${key==='minutes'?`<div class="story-time"><label for="visit-minutes">Available time</label><div class="story-time-field"><input type="number" id="visit-minutes" name="visit-minutes" min="1" step="1" inputmode="numeric" autocomplete="off" placeholder="e.g. 95" value="${validVisitMinutes(answered)?Number(answered):''}" aria-describedby="visit-time-hint"><span>minutes</span></div><p class="subtle" id="visit-time-hint">Include time for visits, walking and getting to an exit.</p></div>`:''}
      <div class="visit-option-grid ${key==='must'?'visit-many-options':''}${key==='minutes'?' story-time-options':''}" role="group" aria-labelledby="visit-question">${question.actions().map(([value,label,detail,photo])=>{
        const pressed=question.multiple ? (value?selections(answered).includes(value):Array.isArray(answered)&&!answered.length):String(answered)===value;
        return `<button type="button" class="visit-choice" data-act="pre-select" data-value="${value}" aria-pressed="${Boolean(pressed)}">
          ${photo?`<img src="${images+photo}" alt="" loading="lazy">`:`<span class="visit-card-icon">${visitIcon(question.icon)}</span>`}
          <span class="visit-choice-copy"><strong>${label}</strong>${detail?`<small>${detail}</small>`:''}</span><span class="visit-check" aria-hidden="true"></span></button>`;
      }).join('')}</div>
    </div>
    <div class="visit-controls"><div class="row">${chip('Back','pre-back')}${chip('Hear question','pre-listen')}${chip('Speak a choice','pre-speak')}</div>
      <button type="button" class="button" data-act="pre-next" ${answered===undefined?'disabled':''}>${arrow(step===5?'Build my itinerary':'Continue')}</button></div>
    <p id="visit-voice-status" class="subtle" role="status"></p>
  </section>`;
}
function presentPrevisit(focus='#visit-question',top=true) {
  save();
  render(focus);
  if (top) main.querySelector('.visit-wizard')?.scrollIntoView({block:'start'});
  if (focus==='#visit-question' && visitDraft().access.audio) listenToQuestion();
}
function chooseVisitAnswer(value) {
  const [draft,key,question]=currentVisitQuestion();
  if (question.multiple) {
    const items=selections(draft.answers[key]);
    if (!value) draft.answers[key]=[];
    else if (items.includes(value)) {
      const remaining=items.filter(id=>id!==value);
      if (remaining.length || ['must','subjects'].includes(key)) draft.answers[key]=remaining;
      else delete draft.answers[key];
    } else if (value===question.exclusive) draft.answers[key]=[value];
    else draft.answers[key]=[...items.filter(id=>id!==question.exclusive),value];
  } else draft.answers[key]=value;
  presentPrevisit(`[data-act="pre-select"][data-value="${value}"]`,false);
}
function listenToQuestion() {
  const statusLine=document.querySelector('#visit-voice-status');
  if (!('speechSynthesis' in window)) {
    if (statusLine) statusLine.textContent='This browser does not offer read-aloud.';
    return;
  }
  const [,,question]=currentVisitQuestion();
  speechSynthesis.cancel();
  const spoken=new SpeechSynthesisUtterance(`${question.question} ${question.actions().map(([,label])=>label).join('. ')}`);
  spoken.lang='en';
  speechSynthesis.speak(spoken);
}
function speakVisitAnswer() {
  const line=document.querySelector('#visit-voice-status');
  const Recognition=window.SpeechRecognition??window.webkitSpeechRecognition;
  if (!Recognition) { line.textContent='Voice input is unavailable in this browser. Tap any card to choose it.';return; }
  const [,field,question]=currentVisitQuestion();
  const spoken=new Recognition();
  spoken.lang='en-US';
  line.textContent='Say a card’s title. Your browser handles voice recognition.';
  spoken.onresult=event=>{
    if (!line.isConnected || currentVisitQuestion()[1]!==field) return;
    const clean=value=>value.toLowerCase().replace(/[^a-z0-9 .]/g,'').trim();
    const words=clean(event.results[0][0].transcript);
    const option=question.actions().find(([,label])=>clean(label)===words||clean(label)===words.replace(/\.$/,''));
    if (option) chooseVisitAnswer(option[0]);
    else line.textContent='Heru didn’t catch a card title. Try again or tap your choice.';
  };
  spoken.onerror=()=>{if(line.isConnected)line.textContent='Voice input could not start. Tap any card to continue.';};
  try { spoken.start(); } catch { line.textContent='Voice input could not start. Tap any card to continue.'; }
}
function preAccessDialog() {
  const draft=visitDraft();
  toolDialog('Accessibility preferences',`<p>Choose what helps you on this visit. Route access uses demonstration data.</p>
    <form class="stack" data-previsit-access>${accessOptions.map(([id,label])=>`<label class="check"><input name="${id}" type="checkbox" ${draft.access[id]?'checked':''}>${label}</label>`).join('')}
    <button type="submit" class="button">Apply preferences</button></form>`);
}
function generatePrevisit() {
  const draft=visitDraft();
  const {answers,access}=draft;
  if (previsitFields.some(key=>answers[key]===undefined)) return;
  const visitor={must:selections(answers.must),subjects:answers.subjects,motivation:selections(answers.motivation)};
  state.minutes=answers.minutes==='open'?null:Number(answers.minutes);
  state.must=visitor.must;
  state.stepFree=Boolean(access.wheel);
  state.interest=answers.subjects[0]??'';
  const companions=selections(answers.group);
  state.profile=({education:'Explorer',history:'Hobbyist',entertainment:companions.includes('family')?'Facilitator':'Experience Seeker',photography:'Experience Seeker',relax:'Recharger'})[visitor.motivation[0]];
  const request={attractions:previsitCatalog(),minutes:state.minutes??Infinity,origin:state.arrival,stepFree:state.stepFree,reducedWalking:Boolean(access.short),groupType:companions,route:gemWalk,exitRoute:gemExitWalk,pace:draft.pace,excluded:draft.excluded};
  const members=groupPreferences();
  const solo=rankVisitPlans({...request,visitors:[visitor]});
  draft.soloIds=solo.best.ids;
  draft.plans=members.length?rankVisitPlans({...request,groupType:companions.includes('solo')?['group']:companions,visitors:[visitor,...members]}):solo;
  draft.editing=false;
  draft.active='best';
  state.plan=draft.plans.best.ids;
  state.navTarget='';
  navResetView();
}

function previsitReview() {
  const draft=visitDraft();
  if (!draft.plans) return '';
  const plan=draft.plans[draft.active];
  const missing=plan.missing.map(id=>stop(id).name);
  const memberTotal=groupPreferences().length;
  const changed=memberTotal&&draft.soloIds.join()!==draft.plans.best.ids.join();
  return `<div class="visit-review"><div class="row">${chip('Recommended plan','pre-plan','best',draft.active==='best')}${draft.plans.backup?chip('Plan B','pre-plan','backup',draft.active==='backup'):''}</div>
    ${missing.length?`<p class="notice"><strong>Must-see trade-off.</strong> This route leaves out ${missing.join(', ')}. Change the visit time, preferences or priorities to try to include them.</p>`:''}
    ${!plan.ids.length?'<p class="notice">No stops fit these preferences and this time budget. Edit your answers to try a longer visit.</p>':''}
    ${!draft.plans.backup?'<p class="subtle">There’s no distinct Plan B that fits this time budget.</p>':''}
    ${memberTotal?`<p class="subtle">${changed?`Group preferences changed the recommendation. Your solo plan was ${draft.soloIds.map(id=>stop(id).name).join(' → ')}.`:'This route also fits the saved group preferences.'}</p>`:''}
    <p class="subtle">Demonstration data for visit durations and access. Follow official venue signage for live guidance.</p>
    <p id="visit-plan-audio" class="subtle" role="status"></p>
    <div class="row">${chip('Hear itinerary','pre-hear-plan')}${chip('Edit answers','pre-edit')}${chip('Customize plan','pre-customize')}${chip('Accessibility','pre-access')}${chip('Plan as a group','pre-group')}${chip('Egyptian Twin quiz','twin-open')}</div></div>`;
}

function previsitAction(act,value) {
  switch(act) {
    case 'pre-select': chooseVisitAnswer(value);return;
    case 'pre-back':
      if (visitDraft().step>0) { visitDraft().step--;presentPrevisit(); }
      else { editingEmail=true;render('#email-form input');main.querySelector('#visit-email')?.scrollIntoView({block:'center'}); }
      return;
    case 'pre-next': {
      const [draft,key]=currentVisitQuestion();
      if (draft.answers[key]===undefined) return;
      if (draft.step<4) { draft.step++;presentPrevisit(); }
      else {
        generatePrevisit();save();render('#visit-itinerary');
        main.querySelector('#visit-itinerary')?.scrollIntoView({block:'start'});
      }
      return;
    }
    case 'pre-edit':
      visitDraft().editing=true;visitDraft().step=0;presentPrevisit();return;
    case 'pre-access': preAccessDialog();return;
    case 'pre-customize': preCustomizeDialog();return;
    case 'pre-listen': listenToQuestion();return;
    case 'pre-speak': speakVisitAnswer();return;
    case 'pre-hear-plan': {
      const message=main.querySelector('#visit-plan-audio');
      if (!('speechSynthesis' in window)) { message.textContent='Read-aloud is unavailable in this browser.';return; }
      const draft=visitDraft();
      const plan=draft.plans[draft.active];
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(plan.ids.length? `Estimated visit time ${plan.total} minutes. Your stops in order: ${plan.ids.map(id=>stop(id).name).join('. ')}`:'No stops fit the current preferences.'));
      message.textContent='Reading your itinerary.';
      return;
    }
    case 'pre-group': openPrevisitGroup();return;
    case 'pre-plan': {
      const draft=visitDraft();
      if (!draft.plans?.[value]) return;
      draft.active=value;
      state.plan=draft.plans[value].ids;
      state.navTarget='';
      navResetView();save();render(`[data-act="pre-plan"][data-value="${value}"]`);
    }
  }
}

function preCustomizeDialog() {
  const draft=visitDraft();
  const protectedIds=[...new Set([...selections(draft.answers.must),...groupPreferences().flatMap(member=>selections(member.must))])];
  const optional=state.plan.filter(id=>!protectedIds.includes(id));
  const omitted=draft.excluded??[];
  toolDialog('Customize your plan',`<p>Walking to the stops and onward to an exit counts toward your time. Must-sees stay prioritized.</p>
    <form class="stack" data-previsit-customize>
      <label>Time available (minutes)<input type="number" name="minutes" min="1" step="1" inputmode="numeric" value="${state.minutes??''}" placeholder="Leave blank for no fixed time"></label>
      <label>Arrival point<select name="arrival">${gemArrivals.map(id=>`<option value="${id}" ${state.arrival===id?'selected':''}>${gemNodes[id].name}</option>`).join('')}</select></label>
      <label>Pace<select name="pace"><option value="balanced">Balanced</option><option value="relaxed" ${draft.pace==='relaxed'?'selected':''}>Unhurried · more time at each stop</option></select></label>
      <fieldset><legend class="label">Leave out optional stops</legend>${[...new Set([...optional,...omitted])].filter(id=>!protectedIds.includes(id)).map(id=>`<label class="check"><input type="checkbox" name="excluded" value="${id}" ${omitted.includes(id)?'checked':''}>${stop(id).name}</label>`).join('')||'<p class="subtle">The current route only has prioritized stops.</p>'}</fieldset>
      <button class="button" type="submit">Update both plans</button>
    </form>`);
}
function saveCustomization(form) {
  const fields=new FormData(form);
  const draft=visitDraft();
  const minutes=fields.get('minutes');
  if (minutes && !validVisitMinutes(minutes)) return;
  draft.answers.minutes=minutes||'open';
  draft.pace=fields.get('pace');
  draft.excluded=fields.getAll('excluded');
  state.arrival=fields.get('arrival');
  generatePrevisit();save();dialog.close();render('#visit-itinerary');
}
