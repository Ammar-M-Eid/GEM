'use strict';

const walkMotion = {frame:0, leg:null, progress:0, running:false, target:'', start:null, duration:0};
const noMapMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
  if (view===1 && !state.navFree && !state.navExit && !state.navTarget && currentStop()?.id===leg.to) {
    state.visited.push(leg.to);
    state.points+=10;
    status.textContent=`You reached ${gemNodes[leg.to].name}. 10 points earned.`;
  } else {
    status.textContent=`Checkpoint confirmed · ${gemNodes[leg.to].name}.`;
  }
  if (navUi.follow) navUi.layer='';
  save();
}

function animateWalkLeg(data,leg,playThrough) {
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
  walkMotion.target=data.active.ids.at(-1);
  navUi.follow=true;
  navUi.layer='';
  navUi.zoom=Math.max(1.55,navUi.zoom);
  redrawWalk('[data-act="walk-play"]');
  animateWalkLeg(data,leg,true);
}
