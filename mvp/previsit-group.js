'use strict';

const preGroupPrefix='horus-visit-group:';
let currentGroupCode='';
let editingGroupMember='';
let usingGroupInvitation=false;
function readPreGroup(code=state.preGroupCode) {
  if (!/^[a-z0-9]{8}$/.test(code??'')) return null;
  try { return JSON.parse(localStorage.getItem(preGroupPrefix+code)); }
  catch { return null; }
}
function groupPreferences() { return readPreGroup()?.members??[]; }
function writePreGroup(code,group) {
  try { localStorage.setItem(preGroupPrefix+code,JSON.stringify(group));return true; }
  catch { return false; }
}
function newGroupCode() { return [...crypto.getRandomValues(new Uint8Array(8))].map(byte=>(byte%36).toString(36)).join(''); }
function groupInviteUrl(code) {
  const address=new URL(location.pathname,location);
  address.searchParams.set('groupInvite',code);
  return address.href;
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
  return `<form class="stack" data-pre-group-member><label>Member name<input name="name" maxlength="28" required value="${html(member?.name)}" placeholder="e.g. Leila"></label>
  <fieldset><legend class="label">Interests</legend><div class="pre-group-subjects">${previsitSubjects.map(([id,label])=>`<label class="check"><input type="checkbox" name="subjects" value="${id}" ${member?.subjects.includes(id)?'checked':''}>${label}</label>`).join('')}</div></fieldset>
  <label>Individual must-sees<select name="must" multiple size="4">${catalog.map(item=>`<option value="${item.id}" ${selections(member?.must).includes(item.id)?'selected':''}>${item.name}</option>`).join('')}</select></label>
  <button class="button" type="submit">${member?'Save changes':'Add member'}</button></form>`;
}
function refreshGroupItinerary() {
  if (view===0 && state.previsit?.plans && !state.previsit.editing) { generatePrevisit();save();render(); }
}
function openPrevisitGroup(code) {
  if (!code && !readPreGroup()) {
    const id=newGroupCode();
    if (!writePreGroup(id,{members:[],hostTwin:state.twinRole??''})) {
      toolDialog('Group planning','<p>This browser is blocking local group storage.</p>');return;
    }
    state.preGroupCode=id;save();
  }
  currentGroupCode=code||state.preGroupCode;
  usingGroupInvitation=Boolean(code);
  editingGroupMember='';
  renderPrevisitGroup();
}
function openInvitedGroup() {
  const code=entry.get('groupInvite');
  if (!code || !/^[a-z0-9]{8}$/.test(code)) return;
  openPrevisitGroup(code);
}
function renderPrevisitGroup() {
  const group=readPreGroup(currentGroupCode);
  if (!group) {
    toolDialog('Join a group','<p>This invitation belongs to a local demo group. Open it in another tab of the same browser on the same site.</p>');return;
  }
  const owner=!usingGroupInvitation;
  const member=group.members.find(item=>item.id===editingGroupMember);
  const twins=[...(group.hostTwin?[{name:'Host',twin:group.hostTwin}]:[]),...group.members.filter(item=>item.twin)];
  toolDialog(owner?'Plan as a group':'Add your visit preferences',`<p>Each person can add interests and a must-see. This demo shares preferences across tabs of this browser.</p>
    ${owner?`<label>Invitation link<input data-pre-invite readonly value="${html(groupInviteUrl(currentGroupCode))}"></label><div class="row">${chip('Copy invitation link','pre-group-copy')}</div>`:''}
    <p id="pre-group-message" class="subtle" role="status"></p>
    ${owner&&group.members.length?`<ul class="pre-group-list">${group.members.map(item=>`<li><div><strong>${html(item.name)}</strong><small>${selections(item.must).length?html(selections(item.must).map(id=>stop(id)?.name).join(', ')):'No must-see selected'}${item.subjects.length?` · ${html(item.subjects.join(', '))}`:''}</small></div><div class="row">${chip('Edit','pre-group-edit',item.id)}${chip('Twin quiz','pre-group-twin',item.id)}</div></li>`).join('')}</ul>`:''}
    ${twins.length?`<div class="pre-group-identities"><h3>Group identities</h3><div class="row">${twins.map(item=>`<span class="tag">${html(item.name)} · ${egyptianTwins[item.twin].name}</span>`).join('')}</div></div>`:''}
    ${groupMemberEditor(member)}`);
}
function saveGroupMember(form) {
  const group=readPreGroup(currentGroupCode);
  if (!group) return;
  const data=new FormData(form);
  const name=data.get('name').trim();
  const line=dialog.querySelector('#pre-group-message');
  if (!name) { line.textContent='Enter a member name.';return; }
  const subjects=[...new Set(data.getAll('subjects'))];
  const must=data.getAll('must');
  let member=group.members.find(item=>item.id===editingGroupMember);
  if (member) Object.assign(member,{name,subjects,must});
  else {
    member={id:newGroupCode(),name,subjects,must,twin:''};
    group.members.push(member);
  }
  if (!writePreGroup(currentGroupCode,group)) { line.textContent='Group changes could not be saved on this device.';return; }
  if (usingGroupInvitation) {
    editingGroupMember=member.id;
    toolDialog('Preferences saved',`<p>${html(name)}, your interests and must-see are saved. The host’s itinerary will update in their tab.</p>${chip('Optional Egyptian Twin quiz','pre-group-twin',member.id)}`);
    return;
  }
  editingGroupMember='';
  refreshGroupItinerary();
  renderPrevisitGroup();
  dialog.querySelector('#pre-group-message').textContent='Member saved. The shared itinerary has been recalculated.';
}
function preGroupAction(act,value) {
  if (act==='pre-group-edit') { editingGroupMember=value;renderPrevisitGroup(); }
  if (act==='pre-group-twin') startTwinQuiz({code:currentGroupCode,memberId:value});
  if (act==='pre-group-copy') {
    const field=dialog.querySelector('[data-pre-invite]');
    copyPrevisitText(field.value,field).then(success=>{
      const line=dialog.querySelector('#pre-group-message');
      if (line) line.textContent=success?'Invitation link copied.':'The invitation link is selected. Copy it to share.';
    });
  }
}
window.addEventListener('storage',event=>{
  if (entry.has('groupInvite') || !state.preGroupCode || event.key!==preGroupPrefix+state.preGroupCode) return;
  refreshGroupItinerary();
  status.textContent='Group preferences updated.';
});
function setupPrevisitForms() {
  dialog.addEventListener('submit',event=>{
    const form=event.target;
    if (form.hasAttribute('data-previsit-customize')) { event.preventDefault();saveCustomization(form);return; }
    if (form.hasAttribute('data-previsit-access')) {
      event.preventDefault();
      const values=new FormData(form);
      visitDraft().access=Object.fromEntries(accessOptions.map(([key])=>[key,values.has(key)]));
      refreshGroupItinerary();
      save();dialog.close();render('[data-act="pre-access"]');
    }
    if (form.hasAttribute('data-pre-group-member')) {
      event.preventDefault();saveGroupMember(form);
    }
  });
}
