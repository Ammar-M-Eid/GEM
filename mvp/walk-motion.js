'use strict';

const walkMotion = {frame:0, leg:null, progress:0, running:false, target:'', start:null, duration:0};
const noMapMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const visitStoryTimers=new Set();

function scheduleVisitStory(callback,delay) {
  const timer=window.setTimeout(()=>{
    visitStoryTimers.delete(timer);
    callback();
  },delay);
  visitStoryTimers.add(timer);
}

function stopVisitSimulation() {
  for (const timer of visitStoryTimers) window.clearTimeout(timer);
  visitStoryTimers.clear();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (typeof stopGuide==='function') stopGuide();
  if (typeof stopOccupancyFeed==='function') stopOccupancyFeed();
  window.clearTimeout(heruNudgeTimer);
  const nudge=document.querySelector('#heru-nudge');
  if (nudge) nudge.hidden=true;
  if (state.visitDemo) state.visitDemo.active=false;
  cancelWalkMotion();
}

function remainingStoryStops() {
  return state.plan.filter(id=>!state.visited.includes(id));
}

function stopForStaff(message='No feasible simulated route. Ask museum staff for an accessible route.') {
  if (state.visitDemo) {
    state.visitDemo.needsStaff=true;
    state.visitDemo.active=false;
  }
  state.notice=message;
  status.textContent=message;
  stopVisitSimulation();
  save();
  redrawWalk();
}

function speakGuidance(text) {
  if (!state.voiceGuidance || !text || !('speechSynthesis' in window) || state.completedVisit) return;
  try {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } catch {}
}

function recalculateAfterQueue() {
  const remaining=remainingStoryStops();
  const optional=remaining.filter(id=>!state.must.includes(id)&&!(state.restBreak&&id==='plaza'));
  const dropped=[];
  const budget=state.minutes===null?Infinity:Math.max(0,state.minutes-elapsed());
  while (optional.length&&scheduleTime(remaining,state.position)>budget) {
    const id=optional.pop();
    remaining.splice(remaining.lastIndexOf(id),1);
    dropped.push(id);
  }
  let breakDropped=false;
  if (state.restBreak&&remaining.includes('plaza')&&!state.must.includes('plaza')&&scheduleTime(remaining,state.position)>budget) {
    remaining.splice(remaining.indexOf('plaza'),1);
    breakDropped=true;
  }
  state.plan=[...state.plan.filter(id=>state.visited.includes(id)),...remaining];
  state.visitDemo.droppedStops=[...(state.visitDemo.droppedStops??[]),...dropped,...(breakDropped?['plaza']:[])];
  const droppedNames=dropped.map(id=>stop(id)?.name).filter(Boolean);
  const mustName=state.must.length?stop(state.must[0])?.name:'your must-see stop';
  if (droppedNames.length) {
    state.notice=`Simulated queue (+${state.queueDelay} min) at ${mustName} — I dropped ${droppedNames.join(', ')} so you still keep ${mustName}${state.restBreak&&!breakDropped?' and your rest break':''}.`;
  } else if (breakDropped) {
    state.notice=`Simulated queue (+${state.queueDelay} min) at ${mustName} — your rest break no longer fits, but ${mustName} stays protected.`;
  } else {
    state.notice=`Simulated queue (+${state.queueDelay} min) at ${mustName} — I recalculated your remaining time and kept ${mustName} on the plan.`;
  }
  speakGuidance(state.notice);
}

function handleStoryEvent(leg) {
  const demo=state.visitDemo;
  if (!demo?.active) return false;
  if (leg.zone==='lift'&&!demo.events?.liftClosure) {
    demo.events.liftClosure=true;
    state.closedLifts=[...new Set([...(state.closedLifts??[]),'lift'])];
    state.notice=state.stepFree
      ? 'Well, there goes my dramatic elevator entrance. Lift B it is.'
      : 'Well, there goes my dramatic elevator entrance. I’ve rerouted you from here.';
    heruMood='concern';
    speakGuidance(state.notice);
    cancelWalkMotion();
    walkMotion.running=true;
    walkMotion.target=remainingStoryStops().at(-1)||'';
    redrawWalk();
    scheduleVisitStory(()=>{
      const reroute=walkRoutes();
      if (!reroute.active.legs.length) return stopForStaff();
      animateWalkLeg(reroute,reroute.active.legs[0],true);
    },noMapMotion.matches?260:1400);
    return true;
  }
  if (state.must.includes(leg.to)&&!demo.events?.queueDelay&&!state.visited.includes(leg.to)) {
    demo.events.queueDelay=true;
    state.queueDelay=10;
    state.walkedMinutes=(state.walkedMinutes??0)+state.queueDelay;
    recalculateAfterQueue();
    heruMood='think';
    cancelWalkMotion();
    walkMotion.running=true;
    walkMotion.target=remainingStoryStops().at(-1)||leg.to;
    redrawWalk();
    scheduleVisitStory(()=>{
      const reroute=walkRoutes();
      if (!reroute.active.legs.length) return stopForStaff();
      animateWalkLeg(reroute,reroute.active.legs[0],true);
    },noMapMotion.matches?260:1600);
    return true;
  }
  return false;
}

function resumeVisitSimulation() {
  if (!state.visitDemo?.active||view!==1) return;
  if (!currentStop()) return finishVisit();
  const data=walkRoutes();
  if (!data.active.legs.length) return stopForStaff();
  walkMotion.running=true;
  walkMotion.target=remainingStoryStops().at(-1)||data.destination||'';
  navUi.follow=true;
  navUi.layer='';
  navUi.zoom=Math.max(1.55,navUi.zoom);
  redrawWalk();
  animateWalkLeg(data,data.active.legs[0],true);
}

function motionPosition(layer,data) {
  const leg = walkMotion.leg;
  const position = navPoint(data.origin,layer);
  const next = data.active.legs[0]?.to;
  if (!position) return null;
  const destination = next ? navPoint(next,layer) : null;
  const bearing = destination ? Math.atan2(destination[0]-position[0],position[1]-destination[1])*180/Math.PI : 0;
  if (!leg || leg.from!==data.origin || !destination || leg.to!==next) return [...position,bearing];
  const fraction=walkMotion.progress;
  return [
    position[0]+(destination[0]-position[0])*fraction,
    position[1]+(destination[1]-position[1])*fraction,
    bearing
  ];
}

function keepLocationCentered(map,world,x,y) {
  const width=world.offsetWidth, height=world.offsetHeight;
  const boundX=Math.max(0,(width*navUi.zoom-map.clientWidth)/2);
  const boundY=Math.max(0,(height*navUi.zoom-map.clientHeight)/2);
  navUi.x=Math.min(boundX,Math.max(-boundX,(.5-x)*width*navUi.zoom));
  navUi.y=Math.min(boundY,Math.max(-boundY,(.5-y)*height*navUi.zoom));
}
function discoveryPosition(data=walkRoutes()) {
  const routing=view===1||view===2;
  const positionData=!routing&&state.position?{origin:state.position,active:{legs:[]}}:data;
  const level=gemNodes[positionData.origin]?.layer??'campus';
  const projections=Object.fromEntries(Object.keys(gemLayers).map(layer=>[layer,motionPosition(layer,positionData)]));
  return {level,projections,origin:positionData.origin,positionName:gemNodes[positionData.origin]?.name,confirmed:Boolean(state.position),
    moving:walkMotion.running||Boolean(walkMotion.frame),playing:walkMotion.running,routing,plan:[...state.plan],
    route:routing?data.active.ids:[],destination:routing?data.active.ids.at(-1):null,
    crowdName:routing&&data.alert?crowdZones[data.alert.zone]:'',canAvoid:data.routeChanged,avoiding:data.useAlternate};
}
function announceDiscoveryPosition(data) {
  window.dispatchEvent(new CustomEvent('horus-discovery-position',{detail:discoveryPosition(data)}));
}
function refreshLocationMarker(data=walkRoutes()) {
  announceDiscoveryPosition(data);
  const map=main.querySelector('[data-walk-map]');
  const world=map?.querySelector('.walk-world');
  if (!world) return;
  map.dataset.follow=String(navUi.follow);
  const marker=world.querySelector('.walker');
  const layer=map.dataset.level;
  const position=motionPosition(layer,data);
  if (marker && position) {
    const {width,height}=gemLayers[layer];
    const [x,y,bearing]=position;
    marker.style.left=`${x/width*100}%`;
    marker.style.top=`${y/height*100}%`;
    marker.style.setProperty('--walker-bearing',`${bearing}deg`);
    marker.style.setProperty('--walker-scale',String(1/navUi.zoom));
    if (navUi.follow) keepLocationCentered(map,world,x/width,y/height);
  }
  transformWalk();
}

function cancelWalkMotion() {
  cancelAnimationFrame(walkMotion.frame);
  Object.assign(walkMotion,{frame:0,running:false,leg:null,progress:0,start:null,target:''});
}

function pauseDemoWalk() {
  cancelAnimationFrame(walkMotion.frame);
  Object.assign(walkMotion,{frame:0,running:false,start:null});
}

function redrawWalk(focus) {
  const options=Boolean(main.querySelector('.walk-settings[open]'));
  const steps=Boolean(main.querySelector('.walk-steps[open]'));
  const control=main.querySelector('[data-act="walk-play"]');
  const scrollY=control?.getBoundingClientRect().top;
  save();
  render(focus);
  if (options) main.querySelector('.walk-settings')?.setAttribute('open','');
  if (steps) main.querySelector('.walk-steps')?.setAttribute('open','');
  const refreshed=main.querySelector('[data-act="walk-play"]');
  if (Number.isFinite(scrollY) && refreshed) {
    window.scrollBy(0,refreshed.getBoundingClientRect().top-scrollY);
  }
}

function confirmWalkLeg(leg) {
  state.previousPosition=leg.from;
  state.position=leg.to;
  if (view===1 && (!state.navFree || state.freeReturn===1)) state.walkedMinutes=(state.walkedMinutes??state.visited.length*5)+leg.minutes;
  const confirmedStop=view===1&&!state.navExit&&stop(leg.to)&&
    (state.navTarget===leg.to||currentStop()?.id===leg.to);
  if (confirmedStop&&!state.visited.includes(leg.to)) {
    state.visited.push(leg.to);
    state.points+=10;
    status.textContent=`Simulated checkpoint reached at ${gemNodes[leg.to].name}. 10 demo points earned.`;
    if (!state.visitDemo?.active) showHeruNudge(`${gemNodes[leg.to].name} added to your demo trail · +10 points.`,true);
  } else {
    status.textContent=`Simulated map position updated · ${gemNodes[leg.to].name}.`;
  }
  if (navUi.follow) navUi.layer='';
  save();
}

function animateWalkLeg(data,leg,playThrough) {
  if (handleStoryEvent(leg)) return;
  const duration = noMapMotion.matches ? 420 : playThrough ? Math.min(1650,770+leg.minutes*220) : 520;
  const alreadyMoving = walkMotion.leg?.from===leg.from && walkMotion.leg?.to===leg.to;
  Object.assign(walkMotion,{leg,progress:alreadyMoving?walkMotion.progress:0,start:null,duration});
  function tick(timestamp) {
    if (!main.querySelector('[data-walk-map]')) return cancelWalkMotion();
    walkMotion.start ??= timestamp-walkMotion.progress*walkMotion.duration;
    walkMotion.progress=Math.min(1,(timestamp-walkMotion.start)/walkMotion.duration);
    if (!noMapMotion.matches) refreshLocationMarker(data);
    if (walkMotion.progress<1) {
      walkMotion.frame=requestAnimationFrame(tick);
      return;
    }
    confirmWalkLeg(leg);
    if (state.visitDemo?.active&&!currentStop()) {
      finishVisit();
      return;
    }
    const destination=walkMotion.target;
    const keepPlaying=playThrough && walkMotion.running && leg.to!==destination;
    Object.assign(walkMotion,{frame:0,running:keepPlaying,leg:null,progress:0,start:null});
    const remaining=walkRoutes();
    if (!keepPlaying || !remaining.active.legs.length) {
      cancelWalkMotion();
      if (leg.to===destination) navUi.arrived=gemNodes[leg.to].name;
      redrawWalk(main.querySelector('[data-act="walk-play"]')===document.activeElement?'[data-act="walk-play"]':undefined);
      if (leg.to===destination) status.textContent=`Arrived at ${gemNodes[leg.to].name}.`;
      return;
    }
    const playFocused=document.activeElement?.dataset.act==='walk-play';
    redrawWalk(playFocused?'[data-act="walk-play"]':undefined);
    animateWalkLeg(remaining,remaining.active.legs[0],true);
  }
  walkMotion.frame=requestAnimationFrame(tick);
}

function toggleDemoWalk() {
  if (walkMotion.running) {
    pauseDemoWalk();
    redrawWalk('[data-act="walk-play"]');
    return;
  }
  if (walkMotion.frame) return;
  const data=walkRoutes();
  const leg=data.active.legs[0];
  if (!leg) return;
  navUi.arrived='';
  walkMotion.running=true;
  const autoplayTarget=view===1&&!state.navFree&&!state.navExit&&!state.navTarget
    ? state.plan.filter(id=>!state.visited.includes(id)).at(-1)
    : '';
  walkMotion.target=autoplayTarget||data.destination||data.active.ids.at(-1);
  navUi.follow=true;
  navUi.layer='';
  navUi.zoom=Math.max(1.55,navUi.zoom);
  redrawWalk('[data-act="walk-play"]');
  animateWalkLeg(data,leg,true);
}
