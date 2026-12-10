'use strict';

let communityGames=[];
let gameNotice='';
const gameInvite=()=>entry.get('game')??'';
async function playRequest(suffix='',body) {
  const url=new URL('../api/games'+suffix,location.href);
  const config={cache:'no-store',signal:AbortSignal.timeout(5000)};
  if (body) Object.assign(config,{method:suffix?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const response=await fetch(url,config);
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error(response.status===404?'That session could not be found. Check the code and try again.':'Shared games need a connection to the Horus server.');
  }
  return response.json();
}
function clearGameInvite() {
  const url=new URL(location.href);
  if (!url.searchParams.has('game')) return;
  url.searchParams.delete('game');
  entry.delete('game');
  history.replaceState(null,'',url);
}
function gameLink(code) {
  const url=new URL(location.pathname,location.href);
  url.searchParams.set('game',code);
  return url.href;
}
function gameBoard(session) {
  const members=[...session.players].sort((a,b)=>b.completed-a.completed||a.name.localeCompare(b.name));
  return `<div class="game-board" data-session-board><h3>Leaderboard</h3><ol class="dv-activity-list">${members.map((member,index)=>
    `<li><span class="dv-rank">${index+1}</span><strong>${html(member.name)}${member.id===session.playerId?' (you)':''}</strong><span>${member.completed*15} pts</span></li>`).join('')}</ol></div>`;
}
function socialVisit() {
  const visit=visitExperience();
  const session=activeVisitSession();
  if (!session?.playerKey) {
    const code=gameInvite();
    return `${gamePickerPanel('social')}
      ${panel(`<h2>Play together</h2><form id="dv-join" class="stack">
        <label>Player name<input name="name" maxlength="24" required value="${html(state.account?.name)}" autocomplete="nickname"></label>
        <label>Session code <span class="subtle">(for joining)</span><input name="code" maxlength="8" autocomplete="off" autocapitalize="characters" value="${html(code.slice(0,8))}"></label>
        <label class="check"><input type="checkbox" name="community"> List my new game in Community</label>
        <div class="row"><button class="button" name="intent" value="create" type="submit">Create game</button><button class="ghost" name="intent" value="join" type="submit">Join game</button></div>
        <p data-game-status role="status" class="subtle">${html(gameNotice)}</p>
      </form>
      <div class="stack">${chip('Browse community games','dv-community')}
      ${communityGames.map(item=>`<div class="row game-community"><strong>${html(visitGames[item.game].title)}</strong><span>${item.players} players</span>${chip('Use code '+item.code,'dv-community-pick',item.code)}</div>`).join('')}</div>`,'stack')}`;
  }
  const done=visitCompletions().filter(item=>item.mode==='social'&&item.session===session.code);
  const next=session.ids.find(id=>!done.some(activity=>activity.id===id));
  return `${panel(`<div class="section-head"><div><h2>${html(visitGames[session.game].title)}</h2><p class="subtle">Session ${html(session.code)} · ${done.length}/${session.ids.length} challenges completed</p></div>
    ${chip('Leave game','dv-game-leave')}</div>
    <label>Invite players<input class="game-link" readonly value="${html(gameLink(session.code))}"></label>
    ${chip('Copy game link','dv-game-copy')}<p data-game-status role="status" class="subtle">${html(gameNotice)}</p>
    ${gameBoard(session)}`,'stack')}${next?visitChallengeCard(next,'social',session.code,session.game):companion('You finished every challenge. Well played!','happy')}`;
}
async function joinVisitSession(data,intent) {
  if (state.stage!==1||state.duringVisit?.mode!=='social') return;
  const name=String(data.get('name')||'').trim();
  const code=String(data.get('code')||'').trim().toUpperCase();
  const statusLine=main.querySelector('[data-game-status]');
  if (!name||intent==='join'&&!/^[A-Z0-9]{8}$/.test(code)) { statusLine.textContent='Enter a player name and a valid eight-character code to join.';return; }
  const visit=visitExperience();
  const playerId=visit.sessions[code]?.playerKey??newGroupCode();
  try {
    const session=intent==='create'?await playRequest('',{game:visit.game,ids:visitChallengeIds(true,visit.game),name,playerId,community:data.has('community')})
      :await playRequest('/'+code,{name,playerId,completed:[]});
    if (state.stage!==1||state.duringVisit!==visit) return;
    visit.session=session.code;
    visit.sessions[session.code]={...session,playerId:session.self,playerKey:playerId,name};
    visitFeedback=null;
    gameNotice='';
    clearGameInvite();
    save();render('top');
  } catch(error) { statusLine.textContent=error.message; }
}
let syncingPlay=false;
async function syncPlaySession() {
  const session=state.stage===1?activeVisitSession():null;
  if (!session?.playerKey||syncingPlay) return;
  syncingPlay=true;
  try {
    const completed=visitCompletions().filter(item=>item.mode==='social'&&item.session===session.code).map(item=>item.id);
    const me=session.players.find(item=>item.id===session.playerId);
    const update=completed.length>(me?.completed??0)?{playerId:session.playerKey,name:session.name,completed}:undefined;
    const fresh=await playRequest('/'+session.code,update);
    if (state.stage!==1||activeVisitSession()!==session||JSON.stringify(session.players)===JSON.stringify(fresh.players)) return;
    session.players=fresh.players;
    save();
    const board=main.querySelector('[data-session-board]');
    if (board) board.outerHTML=gameBoard(session);
  } catch { /* Retain saved scores while disconnected. */ }
  finally { syncingPlay=false; }
}
async function playAction(action,value) {
  if (action==='dv-game-leave') {
    visitExperience().session='';gameNotice='';save();render('top');
  } else if (action==='dv-game-copy') {
    const input=main.querySelector('.game-link');
    if (input) {
      const copied=await copyPrevisitText(input.value,input);
      const line=main.querySelector('[data-game-status]');
      if (line) line.textContent=copied?'Game link copied.':'Copy the selected link to share it.';
    }
  } else if (action==='dv-community-pick') {
    main.querySelector('#dv-join input[name="code"]').value=value;
    main.querySelector('#dv-join input[name="name"]').focus();
  } else if (action==='dv-community') {
    const form=main.querySelector('#dv-join');
    const name=form.elements.name.value;
    const code=form.elements.code.value;
    const community=form.elements.community.checked;
    try {
      communityGames=await playRequest();
      gameNotice=communityGames.length?'Choose a community game below.':'There are no open community games right now.';
    } catch(error) { gameNotice=error.message; }
    if (!form.isConnected) return;
    render('[data-act="dv-community"]');
    const fields=main.querySelector('#dv-join').elements;
    Object.assign(fields.name,{value:name});
    Object.assign(fields.code,{value:code});
    fields.community.checked=community;
  }
}
function setupPlaySessions() {
  const code=gameInvite();
  if (/^[A-Z0-9]{8}$/.test(code)) {
    if (state.stage!==1) { state.completedVisit=null;beginVisit(); }
    const visit=visitExperience();
    visit.mode='social';
    if (visit.session!==code) visit.session='';
    view=1;state.navFree=false;
    save();render('top');
  }
  syncPlaySession();
  setInterval(syncPlaySession,3500);
}
