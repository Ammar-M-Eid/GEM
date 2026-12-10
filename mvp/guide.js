'use strict';

let activePortraitTwin=null;
let cameraStream;
let cameraGeneration=0;
let arReferenceHeading=null;
let arHeading=null;
let portraitUrl='';
let selfie=null;
let lastHeruNudgeView=null;
let heruNudgeTimer=0;
let heruMood='smile';
function heruText(en) { return en; }
function heruMascotSvg(mood='smile') {
  const eyes=mood==='think'
    ? '<g class="heru-eyes"><circle cx="26.5" cy="27" r="6.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.5"/><circle cx="28.5" cy="25.5" r="2.7" fill="#183b54"/><circle cx="29.4" cy="24.5" r="1" fill="#fff"/><circle cx="45.5" cy="27" r="6.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.5"/><circle cx="47.5" cy="25.5" r="2.7" fill="#183b54"/><circle cx="48.4" cy="24.5" r="1" fill="#fff"/><path d="M21 20.5q5.5-2.2 10 0M41 21.5q5-2.6 10-.5" fill="none" stroke="#183b54" stroke-width="1.7" stroke-linecap="round"/></g>'
    : mood==='concern'
      ? '<g class="heru-eyes"><circle cx="26.5" cy="27" r="7.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.6"/><circle cx="26.5" cy="27" r="2.2" fill="#183b54"/><circle cx="27.8" cy="25.6" r="1" fill="#fff"/><circle cx="45.5" cy="27" r="7.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.6"/><circle cx="45.5" cy="27" r="2.2" fill="#183b54"/><circle cx="46.8" cy="25.6" r="1" fill="#fff"/><path d="M20 19q6-3 11 0M41 19q6-3 11 0" fill="none" stroke="#f2c85d" stroke-width="2" stroke-linecap="round"/></g>'
      : mood==='dance'||mood==='happy'||mood==='ready'
        ? '<g class="heru-eyes"><circle cx="26.5" cy="27" r="6.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.5"/><path d="M22.5 28q4-5 8 0" fill="none" stroke="#183b54" stroke-width="2.4" stroke-linecap="round"/><circle cx="45.5" cy="27" r="6.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.5"/><path d="M41.5 28q4-5 8 0" fill="none" stroke="#183b54" stroke-width="2.4" stroke-linecap="round"/></g>'
        : '<g class="heru-eyes"><circle cx="26.5" cy="27" r="6.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.5"/><circle cx="26.5" cy="27.2" r="3" fill="#183b54"/><circle cx="27.8" cy="25.8" r="1.1" fill="#fff"/><circle cx="45.5" cy="27" r="6.2" fill="#fffdf6" stroke="#183b54" stroke-width="1.5"/><circle cx="45.5" cy="27.2" r="3" fill="#183b54"/><circle cx="46.8" cy="25.8" r="1.1" fill="#fff"/></g>';
  return `<svg class="heru-svg" data-mood="${mood}" viewBox="0 0 72 72" width="54" height="54" aria-hidden="true">
    <circle cx="36" cy="36" r="34" fill="#183b54" stroke="#f2c85d" stroke-width="2.5"/>
    <g class="heru-foot-l"><path d="M27 59l-3 5m3-5v5m0-5 3 4" stroke="#f2c85d" stroke-width="2.2" stroke-linecap="round"/></g>
    <g class="heru-foot-r"><path d="M45 59l-3 4m3-4v5m0-5 3 5" stroke="#f2c85d" stroke-width="2.2" stroke-linecap="round"/></g>
    <path class="heru-wing-l" d="M21 41c-8 1-12 7-9 14 5 1 10-2 12-8Z" fill="#167b78" stroke="#102b3c" stroke-width="1.5" stroke-linejoin="round"/>
    <path class="heru-wing-r" d="M51 41c8 1 12 7 9 14-5 1-10-2-12-8Z" fill="#167b78" stroke="#102b3c" stroke-width="1.5" stroke-linejoin="round"/>
    <path class="heru-body" d="M18 46c0-15 6-27 18-29 12 2 18 14 18 29 0 9-8 15-18 15s-18-6-18-15Z" fill="#20a39c" stroke="#102b3c" stroke-width="1.4"/>
    <path d="M24 47c1-7 5-12 12-12s11 5 12 12c-3 7-7 11-12 11s-9-4-12-11Z" fill="#fdf5e2"/>
    <path d="M22 40c4 5 24 5 28 0l-2 5c-6 4-18 4-24 0Z" fill="#f2c85d" stroke="#183b54" stroke-width="1.2"/>
    <path d="M26 42.5h3m5.5 1h3m5.5-1h3" stroke="#183b54" stroke-width="1.6" stroke-linecap="round"/>
    <g class="heru-head">
      <path d="M32 15c2-4 6-4 8 0" fill="#f2c85d" stroke="#183b54" stroke-width="1.2"/>
      <path d="M21 31 25 38l-6-2ZM51 31 47 38l6-2Z" fill="#183b54"/>
      ${eyes}
      <path class="heru-beak" d="M31.5 32.5h9l-4.5 7.5Z" fill="#f2c85d" stroke="#183b54" stroke-width="1.5" stroke-linejoin="round"/>
    </g>
  </svg>`;
}

function guideMessage() {
  if (view===3) return 'What shall we find together next time? Pick a stop and I’ll save it for you.';
  if (state.completedVisit) return 'Thanks for exploring with me! Tell me how it went or pick a new trail for next time.';
  if (view===4) return 'I keep your itinerary, challenges, and next visit here in Profile.';
  if (view===0) return state.plan.length?'Ready when you are! Open your plan to start exploring.':'I’m Horus. Tell me who’s coming and we’ll plan your visit together.';
  if (view===1&&state.duringVisit?.mode==='solo') return 'Every clue is a chance to notice something new. Look closely and have fun!';
  if (view===1&&state.duringVisit?.mode==='social') return 'Share your game link so friends can join the trail with you.';
  if (view===1&&state.duringVisit?.mode==='classic'&&!state.navFree) {
    const data=walkRoutes();
    if (data.alert&&data.routeChanged) return 'There’s a busy passage ahead. I found a quieter way to your next stop.';
    if (currentStop()) return `Next up is ${currentStop().name}. Choose a starting point if the map needs a hint.`;
  }
  return 'Choose a tour or pick a place on the map. I’ll be here if you need me.';
}
function companionContent() {
  const panel=document.querySelector('#falcon-panel');
  if (!panel || panel.hidden) return;
  const mood=state.completedVisit?'happy':heruMood;
  const showTwin=Boolean(state.plan.length && state.stage<2);
  panel.innerHTML=`<div class="falcon-title">${heruMascotSvg(mood)}<div><strong>Horus</strong><small>Your GEM companion</small></div><button class="text-btn" data-act="falcon-toggle" aria-label="Close Horus">Close</button></div>
  <p>${guideMessage()}</p><div class="heru-progress"><span>Journey progress</span><strong>${state.visited.length}/${state.plan.length||'—'} stops</strong></div>
  ${showTwin?heruTwinBubble():''}
  <div class="row">${state.completedVisit?'':chip('Open map','quick-nav','map')}${!state.completedVisit&&!state.visitDemo?.active?chip('Surprise me','heru-surprise'):''}
  ${view===1&&!state.visitDemo?.active&&!state.completedVisit?chip('Find a quieter stop','falcon-quiet'):''}</div>`;
}
function openFalcon() {
  const panel=document.querySelector('#falcon-panel');
  const wasOpen=!panel.hidden;
  panel.hidden=wasOpen;
  document.querySelector('#falcon-toggle').setAttribute('aria-expanded',String(!wasOpen));
  const nudge=document.querySelector('#heru-nudge');
  if (nudge) nudge.hidden=true;
  if (wasOpen) document.querySelector('#falcon-toggle').focus();
  else {
    companionContent();
    panel.querySelector('button').focus();
  }
}
function heruNudgeText() {
  if (view===0) return state.plan.length?'Your Journey Passport is ready. Tap Begin my visit when you are ready.':'Tell me what would make today great and I’ll plan your route.';
  if (view===1) return state.plan.length?'Horus guides this sample route automatically. Location is simulated, not live.':'Choose a place on the map to preview a sample route.';
  if (view===4) return 'Your plan and discoveries stay together here.';
  if (view===2) return 'Your completed visit summary is saved on this device.';
  return 'Your saved interests can shape a different trail.';
}
function showHeruNudge(message=heruNudgeText(),force=false) {
  const nudge=document.querySelector('#heru-nudge');
  if (!nudge || dialog.open || view===0 || state.visitDemo?.active || state.completedVisit || !document.querySelector('#falcon-panel')?.hidden) return;
  if (!force && lastHeruNudgeView===view) return;
  if (!force) lastHeruNudgeView=view;
  const mapAction=view===0?'heru-nudge-map':'heru-nudge-open';
  const mapLabel=view===0?'Open map':'Ask Horus';
  nudge.innerHTML=`<div><strong>Horus’s tip</strong><p>${message}</p></div><div class="heru-nudge-actions"><button type="button" data-act="${mapAction}">${mapLabel}</button><button type="button" data-act="heru-nudge-dismiss" aria-label="Dismiss tip">×</button></div>`;
  nudge.hidden=false;
  window.clearTimeout(heruNudgeTimer);
  heruNudgeTimer=window.setTimeout(()=>{nudge.hidden=true;},6500);
}
function maybeShowHeruNudge() { showHeruNudge(); }
function toolDialog(title, body) {
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${title}</h2><form method="dialog"><button class="ghost" aria-label="Close ${title}">Close</button></form></div>${body}`;
  dialog.setAttribute('aria-labelledby','dialog-title');
  if (!dialog.open) dialog.showModal();
}
function openCameraGuide() {
  const data=walkRoutes();
  const leg=data.active.legs[0];
  dialog.classList.add('ar-guide-dialog');
  if (!leg) return toolDialog('Camera-assisted route preview',`<p>You’re at the destination. Choose a new destination to continue.</p><div class="row">${chip('Open route map','ar-map')}</div>`);
  const cameraPossible=Boolean(navigator.mediaDevices?.getUserMedia);
  const destination=data.destination?gemNodes[data.destination]?.name:'your next selected checkpoint';
  const instruction=gemInstruction(leg);
  const from=gemNodes[leg.from]?.name??'your current checkpoint';
  const to=gemNodes[leg.to]?.name??'the next checkpoint';
  const totalSteps=data.active.legs.length;
  toolDialog('Camera-assisted route preview',`<div class="camera-view"><video autoplay muted playsinline aria-label="Live camera preview"></video>
    <div class="camera-arrow" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M50 6 89 57 63 49 63 89 37 89 37 49 11 57Z" fill="#f5c17e" stroke="#3b271a" stroke-width="4" stroke-linejoin="round"/></svg></div>
    <div class="camera-label"><small>Step ${totalSteps?1:0} of ${totalSteps}</small><strong>${html(instruction)}</strong><small>${leg.minutes} min · ${html(from)} → ${html(to)}</small></div></div>
    <section class="ar-guidance-panel">
      <div class="ar-route-step"><strong>Next checkpoint · ${html(to)}</strong><span>Follow the displayed route toward ${html(destination)}.</span></div>
      <p class="ar-heading-status" id="camera-status" role="status" aria-live="polite">${cameraPossible?'Camera is off. Written directions stay available without camera access.':'Camera preview is unavailable. Use the written direction and route map.'}</p>
      <div class="row">${cameraPossible?primary('Start camera preview','ar-start'):''}${chip('Align screen cue','ar-align')}${chip('Open route map','ar-map')}</div>
    </section>
    <div class="ar-fallback"><strong>Preview limits</strong><p>The camera shows a live view. The arrow is an alignment cue, not a marker anchored to GEM, and this prototype does not know your real indoor position.</p><p>Use the written direction and venue signs. Open the route map to review the path and confirm a checkpoint when you arrive.</p></div>`);
}
function rotateGuide() {
  const pointer=dialog.querySelector('.camera-arrow');
  if (!pointer || arHeading===null || arReferenceHeading===null) return;
  const angle=(arReferenceHeading-arHeading+540)%360-180;
  pointer.style.setProperty('--heading',`${angle}deg`);
}
function readDeviceHeading(event) {
  const compass=event.webkitCompassHeading;
  if (Number.isFinite(compass)) arHeading=compass;
  else if (Number.isFinite(event.alpha)) arHeading=(360-event.alpha)%360;
  rotateGuide();
}
async function startGuideCamera() {
  const generation=++cameraGeneration;
  const video=dialog.querySelector('.camera-view video');
  const message=dialog.querySelector('#camera-status');
  const start=dialog.querySelector('[data-act="ar-start"]');
  if (!video || !navigator.mediaDevices || cameraStream) return;
  start.disabled=true;
  message.textContent='Requesting camera access…';
  try {
    const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});
    if (generation!==cameraGeneration || !dialog.open || !video.isConnected) {
      stream.getTracks().forEach(track=>track.stop());
      return;
    }
    cameraStream=stream;
    video.srcObject=stream;
    message.textContent='Camera active. The arrow remains a screen cue; follow written directions and venue signs.';
    start.hidden=true;
  } catch {
    if (!message.isConnected) return;
    message.textContent='Camera access is unavailable. Use the written direction and route map; your checkpoint progress is unchanged.';
  } finally { start.disabled=false; }
}
async function alignGuide() {
  const message=dialog.querySelector('#camera-status');
  try {
    if (typeof window.DeviceOrientationEvent?.requestPermission==='function' &&
      await window.DeviceOrientationEvent.requestPermission()!=='granted') throw new Error('Permission unavailable');
    if (!message?.isConnected) return;
    window.removeEventListener('deviceorientation',readDeviceHeading);
    window.addEventListener('deviceorientation',readDeviceHeading);
    if (arHeading===null) {
      await new Promise(resolve=>{
        const timer=window.setTimeout(()=>{
          window.removeEventListener('deviceorientation',firstHeading);
          resolve();
        },1200);
        function firstHeading(event) {
          readDeviceHeading(event);
          window.clearTimeout(timer);
          window.removeEventListener('deviceorientation',firstHeading);
          resolve();
        }
        window.addEventListener('deviceorientation',firstHeading,{once:true});
      });
    }
    if (!message.isConnected) return;
    arReferenceHeading=arHeading;
    dialog.querySelector('.camera-arrow')?.style.setProperty('--heading','0deg');
    message.textContent=arReferenceHeading===null ?
      'Phone heading is unavailable. The arrow stays a screen cue; use the written direction and venue signs.' :
      'Cue aligned to your current facing. It is not anchored to the museum; use venue signs for the actual direction.';
  } catch {
    if (message?.isConnected) message.textContent='Rotation access is unavailable. The camera still shows the next checkpoint.';
  }
}
function stopGuide() {
  cameraGeneration++;
  cameraStream?.getTracks().forEach(track=>track.stop());
  cameraStream=null;
  arHeading=null;
  arReferenceHeading=null;
  window.removeEventListener('deviceorientation',readDeviceHeading);
}
function portraitDialog(twin) {
  if (!twin) return;
  activePortraitTwin=twin;
  selfie=null;
  toolDialog('Your Egyptian Twin',`<div class="twin-feature"><img src="${images}guide-${twin.id}.webp" alt="Illustrated portrait of ${twin.name}"><div><span class="tag">${html(twin.role)}</span><h3>${twin.name}</h3><p>${twin.reason}</p><small>Illustration inspired by your Egyptian Twin quiz.</small></div></div>
   <label class="portrait-upload">Add your photo <span class="subtle">(optional)</span><input id="portrait-file" type="file" accept="image/*"></label>
   <p class="subtle">Your browser combines your photo with the illustrated pharaoh. The photo stays on this device.</p>
   <div class="row">${primary('Generate photo','twin-generate')}<a class="ghost" id="portrait-save" download="horus-pharaoh-twin.png" hidden>Download PNG</a></div>
   <p class="subtle" id="portrait-status" role="status"></p><canvas id="portrait-canvas" width="1000" height="680" role="img" aria-label="Your Egyptian Twin keepsake" hidden></canvas>`);
}
function loadPortraitImage(source) {
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=reject;
    image.src=source;
  });
}
function drawPortraitCrop(ctx,image,x,y,w,h) {
  const size=Math.min(image.naturalWidth,image.naturalHeight);
  ctx.drawImage(image,(image.naturalWidth-size)/2,(image.naturalHeight-size)/2,size,size,x,y,w,h);
}
async function generateTwinPortrait() {
  const twin=activePortraitTwin;
  const canvas=dialog.querySelector('#portrait-canvas');
  const hint=dialog.querySelector('#portrait-status');
  if (!canvas || !twin) return;
  const action=dialog.querySelector('[data-act="twin-generate"]');
  action.disabled=true;
  hint.textContent='Creating your keepsake…';
  const visitorFile=selfie ? URL.createObjectURL(selfie) : null;
  try {
    const [visitor,pharaoh]=await Promise.all([loadPortraitImage(visitorFile||portraitAssets.falcon),loadPortraitImage(portraitAssets[twin.id])]);
    if (!canvas.isConnected || !dialog.open) return;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#211913';ctx.fillRect(0,0,1000,680);
    ctx.strokeStyle='#bd9158';ctx.lineWidth=2;ctx.strokeRect(23,23,954,634);
    ctx.fillStyle='#ffe3bb';ctx.font='22px Georgia';ctx.textAlign='center';
    ctx.fillText('HORUS  ·  GRAND EGYPTIAN MUSEUM',500,70);
    drawPortraitCrop(ctx,visitor,63,105,418,418);drawPortraitCrop(ctx,pharaoh,519,105,418,418);
    ctx.strokeRect(63,105,418,418);ctx.strokeRect(519,105,418,418);
    ctx.fillStyle='#fff2df';ctx.font='34px Georgia';
    ctx.fillText(visitorFile?'You':'Horus',272,574);ctx.fillText(twin.name,728,574);
    ctx.fillStyle='#efc99b';ctx.font='19px Georgia';
    ctx.fillText('Your Egyptian Twin  ·  Illustrated visitor keepsake',500,623);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if (!blob || !canvas.isConnected || !dialog.open) return;
    if (portraitUrl) URL.revokeObjectURL(portraitUrl);
    portraitUrl=URL.createObjectURL(blob);
    const save=dialog.querySelector('#portrait-save');
    save.href=portraitUrl;save.hidden=false;canvas.hidden=false;
    hint.textContent='Your keepsake is ready to download.';
  } catch { hint.textContent='Try a JPG, PNG or WebP photo your browser can open.'; }
  finally {
    action.disabled=false;
    if (visitorFile) URL.revokeObjectURL(visitorFile);
  }
}

function setupGuide() {
  window.addEventListener('pagehide',stopGuide);
  dialog.addEventListener('close',()=>{
    stopGuide();
    selfie=null;
    if (portraitUrl) URL.revokeObjectURL(portraitUrl);
    portraitUrl='';
  });
  dialog.addEventListener('change',event=>{
    if (event.target.id!=='portrait-file') return;
    selfie=event.target.files?.[0]??null;
    if (selfie && selfie.size>30*1024*1024) {
      selfie=null;
      event.target.value='';
      dialog.querySelector('#portrait-status').textContent='Choose an image smaller than 30 MB.';
    }
  });
}
function guideAction(act,value) {
  switch(act) {
    case 'falcon-toggle': openFalcon(); return;
    case 'heru-nudge-open': openFalcon(); return;
    case 'heru-nudge-dismiss':
      document.querySelector('#heru-nudge').hidden=true;
      window.clearTimeout(heruNudgeTimer);
      return;
    case 'heru-nudge-map':
      document.querySelector('#heru-nudge').hidden=true;
      if (view===1&&main.querySelector('[data-walk-map]')) jumpToWalk();
      else enterFreeExploration();
      return;
    case 'heru-surprise': {
      const picks=['atrium','tutLifestyle','boatFirst','merenptah','hall','plaza'].filter(id=>gemNodes[id]&&(!state.stepFree||stop(id)?.access!==false));
      const choice=picks[Math.floor(Math.random()*picks.length)]||'atrium';
      if (!state.heruSurpriseBonus) {
        state.heruSurpriseBonus=true;
        state.points+=5;
        save();
      }
      if (!document.querySelector('#falcon-panel').hidden) openFalcon();
      enterFreeExploration(choice);
      showHeruNudge(`Horus picked ${stop(choice)?.name??gemNodes[choice].name} for you! +5 demo curiosity points.`,true);
      return;
    }
    case 'falcon-map': openFalcon(); jumpToWalk(); return;
    case 'falcon-quiet':
      openFalcon(); adapt('quiet'); status.textContent=state.notice; save(); render('#walk-title'); return;
    case 'twin-open':
      state.heruTwinOpen=true;
      state.twinRole=matchEgyptianTwin();
      save();
      if (document.querySelector('#falcon-panel').hidden) openFalcon();
      else companionContent();
      return;
    case 'heru-twin': return toggleHeruTwin();
    case 'twin-generate': return generateTwinPortrait();
    case 'ar-start': return startGuideCamera();
    case 'ar-align': return alignGuide();
    case 'ar-map':
      dialog.close();
      jumpToWalk();
      return;
    default: return egyptianTwinAction(act,value);
  }
}
