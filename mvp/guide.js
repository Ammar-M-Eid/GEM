'use strict';

let activePortraitTwin=null;
let cameraStream;
let cameraGeneration=0;
let arReferenceHeading=null;
let arHeading=null;
let portraitUrl='';
let selfie=null;

function guideMessage() {
  if (view===4) return 'Your Journey Passport holds your itinerary and completed discoveries.';
  if (view===0) return state.profile ? 'Your route is ready. I can introduce your Egyptian Twin or show you how to get to the museum entrance.' : 'Tell me what you would enjoy at GEM. I’ll build a route around your choices.';
  if (view===1) {
    if (!state.navFree && ['solo','social'].includes(state.duringVisit?.mode)) return 'Each challenge is tied to a mapped stop. Choose Show on map to find it, or check your Journey Passport for your badges.';
    const data=walkRoutes();
    if (data.alert) return `I found a busy passage ahead. ${data.routeChanged?'You can take a quieter path and keep your itinerary.':'I’ll keep your current route visible.'}`;
    return currentStop() ? `Your next planned stop is ${currentStop().name}. Follow the map and confirm each checkpoint along the way.` : 'You’ve reached the end of your itinerary. I can take you to the nearest mapped exit.';
  }
  if (view===2) return 'Your visit is in the journal. I can guide you out or help you make a souvenir.';
  return 'Your return trail brings forward your favorite themes and adds places you haven’t seen.';
}
function companionContent() {
  const panel=document.querySelector('#falcon-panel');
  if (!panel || panel.hidden) return;
  panel.innerHTML=`<div class="falcon-title"><img src="${images}guide-falcon.webp" alt=""><div><strong>Horus</strong><small>Your GEM companion</small></div><button class="text-btn" data-act="falcon-toggle" aria-label="Close Horus">Close</button></div>
  <p>${guideMessage()}</p><div class="row">${state.profile?chip('Egyptian Twin','twin-open'):''}${state.plan.length&&view<3?chip(view===2?'Show way out':'Show my map','falcon-map'):''}
  ${view===1?chip('Find a quieter stop','falcon-quiet'):''}${!state.profile?'<a class="ghost" href="#visit-email">Plan my visit</a>':''}</div>`;
}
function openFalcon() {
  const panel=document.querySelector('#falcon-panel');
  const wasOpen=!panel.hidden;
  panel.hidden=wasOpen;
  document.querySelector('#falcon-toggle').setAttribute('aria-expanded',String(!wasOpen));
  if (wasOpen) document.querySelector('#falcon-toggle').focus();
  else {
    companionContent();
    panel.querySelector('button').focus();
  }
}
function toolDialog(title, body) {
  dialog.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${title}</h2><form method="dialog"><button class="ghost" aria-label="Close ${title}">Close</button></form></div>${body}`;
  dialog.setAttribute('aria-labelledby','dialog-title');
  if (!dialog.open) dialog.showModal();
}
function openCameraGuide() {
  const data=walkRoutes();
  const leg=data.active.legs[0];
  if (!leg) return toolDialog('AR view','<p>You’re at the destination. Choose a new destination to open camera guidance.</p>');
  const cameraPossible=Boolean(navigator.mediaDevices?.getUserMedia);
  toolDialog('Falcon AR guide',`<div class="camera-view"><video autoplay muted playsinline aria-label="Live camera"></video>
    <div class="camera-arrow" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M50 6 89 57 63 49 63 89 37 89 37 49 11 57Z" fill="#f5c17e" stroke="#3b271a" stroke-width="4" stroke-linejoin="round"/></svg></div>
    <div class="camera-label"><strong>${gemInstruction(leg)}</strong><small>${leg.minutes} min · From ${gemNodes[leg.from].name}</small></div></div>
    <p class="subtle" id="camera-status">${cameraPossible?'Camera is off. Start the camera for checkpoint guidance.':'Camera is unavailable here. Open HORUS over HTTPS on your phone, or use the map.'}</p>
    <div class="row">${cameraPossible?primary('Start camera','ar-start'):''}${cameraPossible?chip('Align arrow','ar-align'):''}</div>
    <p class="subtle">Face the signed next checkpoint, then align the arrow. This preview uses your confirmed map position and phone rotation.</p>`);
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
    message.textContent='Camera active. Align the arrow at your checkpoint.';
    start.hidden=true;
  } catch {
    if (!message.isConnected) return;
    message.textContent='Camera access is unavailable. Check your browser permissions or return to the map.';
  } finally { start.disabled=false; }
}
async function alignGuide() {
  const message=dialog.querySelector('#camera-status');
  try {
    if (typeof window.DeviceOrientationEvent?.requestPermission==='function' &&
      await window.DeviceOrientationEvent.requestPermission()!=='granted') throw new Error('Permission unavailable');
    if (!message?.isConnected) return;
    window.addEventListener('deviceorientation',readDeviceHeading);
    arReferenceHeading=arHeading;
    dialog.querySelector('.camera-arrow')?.style.setProperty('--heading','0deg');
    message.textContent=arReferenceHeading===null ?
      'Arrow aligned on screen. Hold steady, then select Align arrow again if your phone offers rotation.' :
      'Arrow aligned. Confirm the next checkpoint in the map when you arrive.';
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
    case 'falcon-map': openFalcon(); jumpToWalk(); return;
    case 'falcon-quiet':
      openFalcon(); adapt('quiet'); status.textContent=state.notice; save(); render('#walk-title'); return;
    case 'twin-open': return startTwinQuiz();
    case 'twin-generate': return generateTwinPortrait();
    case 'ar-start': return startGuideCamera();
    case 'ar-align': return alignGuide();
    default: return egyptianTwinAction(act,value);
  }
}
