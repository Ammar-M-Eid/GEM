'use strict';

const preGroupPrefix='horus-visit-group:';
const guestKey=code=>'horus-group-guest:'+code;
const groupCodePattern=/^(?:[a-z0-9]{8}|[a-f0-9]{24})$/;
let currentGroupCode='';
let editingGroupMember='';
let usingGroupInvitation=false;
let groupSyncTimer;

function readPreGroup(code=state.preGroupCode) {
  if (!groupCodePattern.test(code??'')) return null;
  try { return JSON.parse(localStorage.getItem(preGroupPrefix+code)); }
  catch { return null; }
}
function groupPreferences() { return readPreGroup()?.members??[]; }
function writePreGroup(code,group) {
  try { localStorage.setItem(preGroupPrefix+code,JSON.stringify(group));return true; }
  catch { return false; }
}
function newGroupCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)),byte=>byte.toString(16).padStart(2,'0')).join('');
}
function groupInviteUrl(code,shared) {
  const address=new URL(location.pathname,location);
  address.searchParams.set('groupInvite',code);
  if (shared) address.searchParams.set('shared','1');
  return address.href;
}
async function groupRequest(path='',options={}) {
  const response=await fetch(new URL('../api/groups'+path,location.href),{
    ...options,cache:'no-store',signal:AbortSignal.timeout(4500),
    headers:{'Content-Type':'application/json',...options.headers}
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Group service unavailable');
  return response.json();
}
async function copyPrevisitText(text,input) {
  try { await navigator.clipboard.writeText(text);return true; }
  catch {
    if (!input) return false;
    input.focus();input.select();
    try { return document.execCommand('copy'); } catch { return false; }
  }
}
function groupMemberEditor(member) {
  return `<form class="stack" data-pre-group-member><label>Your first name or nickname<input name="name" maxlength="28" required value="${html(member?.name)}" placeholder="e.g. Leila"></label>
  <fieldset><legend class="label">Interests (optional)</legend><div class="pre-group-subjects">${previsitSubjects.map(([id,label])=>`<label class="check"><input type="checkbox" name="subjects" value="${id}" ${member?.subjects.includes(id)?'checked':''}>${label}</label>`).join('')}</div></fieldset>
  <fieldset><legend class="label">Must-see stops (optional)</legend><div class="pre-group-subjects group-must-options">${catalog.map(item=>`<label class="check"><input type="checkbox" name="must" value="${item.id}" ${selections(member?.must).includes(item.id)?'checked':''}>${item.name}</label>`).join('')}</div></fieldset>
  <fieldset><legend class="label">Visit preferences (optional)</legend><div class="pre-group-subjects">${[['stepFree','Step-free route'],['short','Less walking'],['break','Include a break']].map(([key,label])=>`<label class="check"><input type="checkbox" name="${key}" ${member?.[key]?'checked':''}>${label}</label>`).join('')}</div></fieldset>
  <button class="button" type="submit">${usingGroupInvitation?'Send preferences':member?'Save changes':'Add member'}</button></form>`;
}
function refreshGroupItinerary() {
  if (view!==0||!state.previsit?.plans||state.previsit.editing||state.previsit.answers.party==='solo') return;
  if (state.previsit.saved||state.previsit.orderEdited) {
    state.previsit.blendPending=true;
    if (state.previsit.showPlan||!state.previsit.saved) render();
  } else { generatePrevisit();render(); }
  save();
}
async function syncGroup() {
  const code=state.preGroupCode;
  const group=readPreGroup(code);
  if (!group?.token) return;
  try {
    const {members}=await groupRequest('/'+code,{headers:{Authorization:'Bearer '+group.token}});
    if (state.preGroupCode!==code||JSON.stringify(groupPreferences())===JSON.stringify(members)) return;
    writePreGroup(code,{...group,members});
    refreshGroupItinerary();
    const line=dialog.querySelector('#pre-group-message');
    if (dialog.open&&line) line.textContent='Guest preferences updated. Close this window to review the blend.';
    status.textContent='Guest preferences updated.';
  } catch { /* Keep the last available snapshot until the server responds. */ }
}
function setupSharedGroup() {
  if (groupSyncTimer||entry.has('groupInvite')) return;
  syncGroup();
  groupSyncTimer=window.setInterval(syncGroup,2500);
  window.addEventListener('focus',syncGroup);
}
async function openPrevisitGroup(code) {
  usingGroupInvitation=Boolean(code);
  editingGroupMember='';
  if (!code&&!readPreGroup()) {
    toolDialog('Invite people to plan','<p role="status">Creating your invitation…</p>');
    let id=newGroupCode();
    let group={members:[]};
    try {
      const shared=await groupRequest('',{method:'POST',body:'{}'});
      id=shared.code;group={members:[],token:shared.token};
    } catch { /* The static app exchanges responses through a link. */ }
    if (readPreGroup()) { currentGroupCode=state.preGroupCode;renderPrevisitGroup();return; }
    if (!writePreGroup(id,group)) {
      toolDialog('Invite people to plan','<p>This browser is blocking local group storage.</p>');return;
    }
    state.preGroupCode=id;save();
    if (!dialog.open) return;
  }
  currentGroupCode=code||state.preGroupCode;
  renderPrevisitGroup();
}
function openInvitedGroup() {
  const code=entry.get('groupInvite');
  if (code&&groupCodePattern.test(code)) openPrevisitGroup(code);
  importGroupReply();
}
function importGroupReply() {
  if (!location.hash.startsWith('#groupReply=')) return;
  try {
    const reply=JSON.parse(decodeURIComponent(location.hash.slice(12)));
    const group=readPreGroup(reply.code);
    if (!group||state.preGroupCode!==reply.code||view!==0) throw new Error();
    const member=normalizeGroupMember(reply.member);
    if (!member||group.members.length>=30&&!group.members.some(item=>item.id===member.id)) throw new Error();
    group.members=group.members.filter(item=>item.id!==member.id).concat(member);
    if (!writePreGroup(reply.code,group)) throw new Error();
    history.replaceState(null,'',location.pathname+location.search);
    refreshGroupItinerary();
    toolDialog('Guest response added',`<p>${html(member.name)}’s preferences are ready to blend into your visit plan.</p>`);
  } catch {
    toolDialog('Open a guest response','<p>Open this response in the browser where you created the invitation.</p>');
  }
}
function renderPrevisitGroup() {
  const group=readPreGroup(currentGroupCode);
  const owner=!usingGroupInvitation;
  if (owner&&!group) return;
  const member=owner?group.members.find(item=>item.id===editingGroupMember):null;
  const shared=Boolean(group?.token||!owner&&entry.get('shared')==='1');
  toolDialog(owner?'Invite people to plan':'Add your visit preferences',
    `<p>${owner?(shared?'Share this link. Guest choices appear in the blend as they arrive.':'Share this link. On the static demo, guests send a response link back for you to open.'):'Your name and selections will be shared with the host.'}</p>
    ${owner?`<label>Invitation link<input data-pre-invite readonly value="${html(groupInviteUrl(currentGroupCode,shared))}"></label><div class="row">${chip('Copy invitation link','pre-group-copy')}</div>`:''}
    <p id="pre-group-message" class="subtle" role="status"></p>
    ${owner&&group.members.length?`<ul class="pre-group-list">${group.members.map(item=>`<li><div><strong>${html(item.name)}</strong><small>${html(selections(item.must).map(id=>stop(id)?.name).filter(Boolean).join(', ')||'No must-see selected')}</small></div>${chip('Edit','pre-group-edit',item.id)}</li>`).join('')}</ul>`:''}
    ${owner?`<details ${member?'open':''}><summary>Add or edit preferences for someone</summary>${groupMemberEditor(member)}</details>`:groupMemberEditor(null)}`);
}
function normalizeGroupMember(member) {
  if (!member||!groupCodePattern.test(member.id??'')||typeof member.name!=='string'||!member.name.trim()) return null;
  const tags=selections(member.subjects);
  const must=selections(member.must);
  return {id:member.id,name:member.name.trim().slice(0,28),subjects:previsitSubjects.map(([id])=>id).filter(id=>tags.includes(id)),
    must:catalog.map(item=>item.id).filter(id=>must.includes(id)),stepFree:member.stepFree===true,short:member.short===true,break:member.break===true};
}
async function saveGroupMember(form) {
  const group=readPreGroup(currentGroupCode);
  const data=new FormData(form);
  const line=dialog.querySelector('#pre-group-message');
  let prior=editingGroupMember;
  if (usingGroupInvitation) {
    try { prior=localStorage.getItem(guestKey(currentGroupCode)); } catch {}
  }
  const member=normalizeGroupMember({id:prior||newGroupCode(),name:data.get('name'),subjects:data.getAll('subjects'),must:data.getAll('must'),
    stepFree:data.has('stepFree'),short:data.has('short'),break:data.has('break')});
  if (!member) { line.textContent='Enter a name.';return; }
  const button=form.querySelector('button[type="submit"]');
  button.disabled=true;
  try {
    if (usingGroupInvitation&&entry.get('shared')!=='1') {
      try { localStorage.setItem(guestKey(currentGroupCode),member.id); } catch {}
      const address=new URL(location.pathname,location.href);
      address.hash='groupReply='+encodeURIComponent(JSON.stringify({code:currentGroupCode,member}));
      toolDialog('Send your response',`<p>Send this link to the host. Opening it adds your preferences to their blend.</p><label>Response link<input data-pre-invite readonly value="${html(address.href)}"></label>${chip('Copy response link','pre-group-copy')}<p id="pre-group-message" role="status"></p>`);
      return;
    }
    if (usingGroupInvitation||group.token) {
      const result=await groupRequest('/'+currentGroupCode+'/members',{method:'PUT',body:JSON.stringify(member)});
      if (usingGroupInvitation) {
        try { localStorage.setItem(guestKey(currentGroupCode),member.id); } catch {}
        toolDialog('Preferences sent',`<p>Thanks, ${html(member.name)}. The host can now see how your choices fit the group plan.</p>`);
        return;
      }
      if (!result.ok) throw new Error();
      await syncGroup();
    } else {
      group.members=group.members.filter(item=>item.id!==member.id).concat(member);
      if (!writePreGroup(currentGroupCode,group)) throw new Error();
      refreshGroupItinerary();
    }
    editingGroupMember='';renderPrevisitGroup();
    dialog.querySelector('#pre-group-message').textContent='Member saved.';
  } catch {
    line.textContent='The preferences could not be saved. Please try again.';
  } finally { button.disabled=false; }
}
function preGroupAction(act,value) {
  if (act==='pre-group-edit') { editingGroupMember=value;renderPrevisitGroup(); }
  if (act==='pre-group-copy') {
    const field=dialog.querySelector('[data-pre-invite]');
    copyPrevisitText(field.value,field).then(success=>{
      const line=dialog.querySelector('#pre-group-message');
      if (line) line.textContent=success?'Link copied.':'The link is selected. Copy it to share.';
    });
  }
}
window.addEventListener('hashchange',importGroupReply);
window.addEventListener('storage',event=>{
  if (entry.has('groupInvite')||!state.preGroupCode||event.key!==preGroupPrefix+state.preGroupCode) return;
  refreshGroupItinerary();
});
function setupPrevisitForms() {
  dialog.addEventListener('submit',event=>{
    const form=event.target;
    if (form.hasAttribute('data-previsit-customize')) { event.preventDefault();saveCustomization(form);return; }
    if (form.hasAttribute('data-previsit-access')) {
      event.preventDefault();
      const values=new FormData(form);
      visitDraft().access=Object.fromEntries(accessOptions.map(([key])=>[key,values.has(key)]));
      if (view===0&&state.previsit?.plans&&!state.previsit.editing) generatePrevisit();
      save();dialog.close();render('[data-act="pre-access"]');
    }
    if (form.hasAttribute('data-pre-group-member')) {
      event.preventDefault();saveGroupMember(form);
    }
  });
}
