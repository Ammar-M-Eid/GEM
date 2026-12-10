'use strict';

const egyptianTwins={
  explorer:{name:'Khufu',id:'khufu',role:'Explorer',keywords:['curiosity','discovery'],reason:'Your interests point to discovery and connections between objects.',recommendations:['boatFirst','craft']},
  facilitator:{name:'Hapi',id:'hapi',role:'Shared discoveries',keywords:['care','sharing'],reason:'Your choices lean toward discoveries that are good to share.',recommendations:['daily','boatFirst']},
  seeker:{name:'Tutankhamun',id:'tutankhamun',role:'Icon seeker',keywords:['landmarks','stories'],reason:'Your must-see and interests point to memorable highlights and their stories.',recommendations:['tutLifestyle','atrium']},
  hobbyist:{name:'Merenptah',id:'merenptah',role:'Detail finder',keywords:['details','craft'],reason:'Your interests lean toward details, craft and close looking.',recommendations:['merenptah','craft']},
  recharger:{name:'Sekhmet',id:'sekhmet',role:'Slow explorer',keywords:['pause','focus'],reason:'Your choices leave room for an unhurried visit and a thoughtful pause.',recommendations:['hall','plaza']}
};
const personaToTwinRole={
  Explorer:'explorer',
  Facilitator:'facilitator',
  'Experience Seeker':'seeker',
  'Professional / Hobbyist':'hobbyist',
  Recharger:'recharger'
};

function matchEgyptianTwin() {
  const answers=state.previsit?.answers??{};
  const interests=selections(answers.subjects).map(String);
  const mustSee=selections(answers.must);
  const focus=(interests.join(' ')+' '+state.interest+' '+state.profile).toLowerCase();
  if (mustSee.some(id=>id.startsWith('tut'))||/tutankhamun|royal|story|belief/.test(focus)) return 'seeker';
  if (/craft|material|object|detail/.test(focus)) return 'hobbyist';
  if (/family|together|share/.test(focus)||state.profile==='Facilitator') return 'facilitator';
  if (answers.motivation==='unhurried'||state.profile==='Recharger') return 'recharger';
  return personaToTwinRole[state.profile]??'explorer';
}

function heruTwinBubble() {
  const role=state.twinRole||matchEgyptianTwin();
  const twin=egyptianTwins[role];
  if (!twin) return '';
  const reveal=Boolean(state.heruTwinOpen);
  return `<div class="heru-twin">
    ${reveal?`<div class="heru-twin-result"><img src="${images}guide-${twin.id}.webp" alt="Illustration of ${html(twin.name)}"><div><span class="tag">Your playful match</span><strong>${html(twin.name)} · ${html(twin.role)}</strong><p>${html(twin.reason)}</p><div class="twin-keywords">${twin.keywords.map(word=>`<span class="tag">${html(word)}</span>`).join('')}</div><small>Matched from your interests and must-see. This is a playful profile, not a historical connection.</small></div></div>`:`<p>I can match you with an Egyptian Twin from your interests. No quiz required.</p>`}
    <button type="button" class="ghost" data-act="heru-twin">${reveal?'Hide Twin match':'Meet your Egyptian Twin'}</button>
  </div>`;
}

function toggleHeruTwin() {
  state.heruTwinOpen=!state.heruTwinOpen;
  if (state.heruTwinOpen) {
    state.twinRole=matchEgyptianTwin();
    state.twinRewarded=true;
  }
  save();
  companionContent();
  if (view===0) render('[data-act="heru-twin"]');
}

function startTwinQuiz() {
  state.heruTwinOpen=true;
  state.twinRole=matchEgyptianTwin();
  save();
  openFalcon();
}

function egyptianTwinAction(act) {
  if (act==='heru-twin' || act==='twin-open' || act==='twin-instant') toggleHeruTwin();
}
