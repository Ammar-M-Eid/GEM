'use strict';

const egyptianTwins={
  explorer:{name:'Khufu',id:'khufu',role:'Explorer',reason:'You’re curious about how unfamiliar things came to be and like a visit that leaves room for discovery.',recommendations:['boatFirst','craft']},
  facilitator:{name:'Hapi',id:'hapi',role:'Facilitator',reason:'You make space for others and enjoy discoveries that give everyone something to talk about.',recommendations:['daily','boatFirst']},
  seeker:{name:'Tutankhamun',id:'tutankhamun',role:'Experience Seeker',reason:'You’re drawn to memorable highlights and the stories behind the objects people recognize.',recommendations:['tutLifestyle','atrium']},
  hobbyist:{name:'Merenptah',id:'merenptah',role:'Professional / Hobbyist',reason:'You like to examine details, connect evidence and spend time on a subject that interests you.',recommendations:['merenptah','craft']},
  recharger:{name:'Sekhmet',id:'sekhmet',role:'Recharger',reason:'You value an unhurried visit and prefer to give an arresting object or space your full attention.',recommendations:['hall','plaza']}
};
const twinQuestions=[
  ['What catches your attention first?',['An unfamiliar object','A story worth sharing','The iconic piece','A detail most people miss','A space where I can pause']],
  ['What would make the visit feel worthwhile?',['Finding something unexpected','Connecting with the people I came with','Seeing a landmark I’ll remember','Following one subject in depth','Having time to look slowly']],
  ['When there’s time for one last stop, what do you choose?',['A gallery I haven’t heard about','Something we can enjoy together','A museum favorite','An object I want to compare with another','A quiet place to take it all in']]
];
let twinQuiz={index:0,picks:[],result:'',member:null};
function startTwinQuiz(member=null) {
  if (!member && state.twinRole && egyptianTwins[state.twinRole]) {
    twinQuiz={index:0,picks:[],result:state.twinRole,member:null};
    return renderTwinResult();
  }
  twinQuiz={index:0,picks:[],result:'',member};
  renderTwinQuiz();
}
function renderTwinQuiz() {
  const [question,answers]=twinQuestions[twinQuiz.index];
  const roles=Object.keys(egyptianTwins);
  toolDialog('Egyptian Twin quiz',`<p class="subtle">Optional · Question ${twinQuiz.index+1} of 3</p>
    <h3 class="twin-quiz-question">${question}</h3><div class="twin-question-options">${answers.map((answer,i)=>chip(answer,'twin-answer',roles[i],twinQuiz.picks[twinQuiz.index]===roles[i])).join('')}</div>
    ${twinQuiz.index>0?chip('Back','twin-back'):''}`);
}
function pickTwinAnswer(role) {
  if (!egyptianTwins[role]) return;
  twinQuiz.picks[twinQuiz.index]=role;
  if (twinQuiz.index<twinQuestions.length-1) { twinQuiz.index++;renderTwinQuiz();return; }
  twinQuiz.result=[...new Set(twinQuiz.picks)].sort((a,b)=>twinQuiz.picks.filter(item=>item===b).length-twinQuiz.picks.filter(item=>item===a).length)[0];
  renderTwinResult();
}
function renderTwinResult() {
  const twin=egyptianTwins[twinQuiz.result];
  if (!twin) return;
  toolDialog('Meet your Egyptian Twin',`<div class="twin-feature"><img src="${images}guide-${twin.id}.webp" alt="Artistic illustration of ${twin.name}">
    <div><span class="tag">${twin.role}</span><h3>${twin.name}</h3><p>${twin.reason}</p><small>A playful match based on your answers.</small></div></div>
    <h3 class="twin-quiz-question">Related stops to explore</h3><ul class="twin-ideas">${twin.recommendations.map(id=>`<li>${stop(id)?.name}</li>`).join('')}</ul>
    <div class="row">${primary('Save identity','twin-save')}${chip('Share','twin-share')}${!twinQuiz.member?chip('Make a photo keepsake','twin-photo'):''}${chip('Retake quiz','twin-retake')}</div>
    <p id="twin-optional-status" class="subtle" role="status"></p>
    <label id="twin-share-fallback" hidden>Copy this identity<input readonly></label>`);
}
function saveTwinResult() {
  const {result,member}=twinQuiz;
  if (!egyptianTwins[result]) return;
  const line=dialog.querySelector('#twin-optional-status');
  if (member) {
    const group=readPreGroup(member.code);
    const entry=group?.members.find(item=>item.id===member.memberId);
    if (!entry) { line.textContent='This group member is no longer available.';return; }
    entry.twin=result;
    line.textContent=writePreGroup(member.code,group)?'Identity saved to the group.':'Identity could not be saved.';
    return;
  }
  state.twinRole=result;save();
  const group=readPreGroup();
  if (group) { group.hostTwin=result;writePreGroup(state.preGroupCode,group); }
  line.textContent='Identity saved on this device.';
}
async function shareTwinResult() {
  const twin=egyptianTwins[twinQuiz.result];
  if (!twin) return;
  const text=`My HORUS Egyptian Twin is ${twin.name} · ${twin.role}.`;
  const line=dialog.querySelector('#twin-optional-status');
  if (navigator.share) {
    try { await navigator.share({title:'My Egyptian Twin',text});return; }
    catch (error) { if (error.name==='AbortError') return; }
  }
  if (await copyPrevisitText(text)) { line.textContent='Identity copied to clipboard.';return; }
  const fallback=dialog.querySelector('#twin-share-fallback');
  fallback.hidden=false;fallback.querySelector('input').value=text;
  fallback.querySelector('input').focus();fallback.querySelector('input').select();
}
function egyptianTwinAction(act,value) {
  switch(act) {
    case 'twin-answer':pickTwinAnswer(value);return;
    case 'twin-back':twinQuiz.index--;renderTwinQuiz();return;
    case 'twin-retake':twinQuiz={index:0,picks:[],result:'',member:twinQuiz.member};renderTwinQuiz();return;
    case 'twin-save':saveTwinResult();return;
    case 'twin-share':return shareTwinResult();
    case 'twin-photo':return portraitDialog(egyptianTwins[twinQuiz.result]);
  }
}
