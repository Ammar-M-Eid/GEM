'use strict';

const navUi = {layer:'', zoom:1, x:0, y:0, inspected:'', feed:null, follow:false, arrived:''};
const focusNav = '#walk-title';
const mapReferences = Object.fromEntries(siteMaps.gates.points
  .filter(([id,,x])=>x!==null && !['2','10'].includes(id))
  .map(([id,name,x,y,detail])=>[`ref${id}`,{name,layer:'campus',x,y,detail}]));
Object.assign(mapReferences,{
  boats:{name:'Khufu’s Boats Museum',layer:'campus',x:249,y:404,detail:'Site landmark from the supplied plan.'},
  glass:{name:'Glass Court',layer:'campus',x:335,y:313,detail:'Site landmark from the supplied plan.'},
  gardens:{name:'Land of Egypt Gardens',layer:'campus',x:189,y:477,detail:'Site landmark from the supplied plan.'}
});
const walkNode = id => placeDetails(id);
const collectionTargets = () => catalog.map(item=>item.id);
const activeOptions = avoid => ({stepFree:state.stepFree, zones:zoneSnapshot(), avoid});

function zoneSnapshot() {
  if (navUi.feed && Date.now() - navUi.feed.updated < 90000) return navUi.feed.zones;
  return state.navSample ? {campus:'busy',concourse:'busy',galleries:'busy'} : {};
}
function crowdSource() {
  if (navUi.feed && Date.now() - navUi.feed.updated < 90000) return 'Venue occupancy feed';
  return state.navSample ? 'Sample Wi-Fi occupancy' : 'Occupancy unavailable';
}
function setupOccupancyFeed() {
  const path = entry.get('occupancy');
  if (!path || !/^\/(?!\/)[\w/-]+\.json$/.test(path) || !/^https?:$/.test(location.protocol)) return;
  const update = async () => {
    try {
      const response = await fetch(path,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(5000)});
      if (!response.ok) throw new Error('Missing occupancy');
      const payload = await response.json();
      const updated = Date.parse(payload.updatedAt);
      if (!Number.isFinite(updated) || updated > Date.now()+10000 || Date.now()-updated>=90000) throw new Error('Stale occupancy');
      const zones = Object.fromEntries(Object.keys(crowdZones).flatMap(id=>{
        const level=payload.zones?.[id];
        return ['quiet','moderate','busy'].includes(level) ? [[id,level]] : [];
      }));
      navUi.feed={updated,zones};
    } catch { navUi.feed=null; }
    if (view===1 || view===2) refreshWalkReadout();
  };
  update();
  window.setInterval(update,30000);
}

function walkRoutes() {
  const origin = view===0 ? state.arrival : state.position || state.visited.at(-1) || state.arrival;
  const destination = state.navExit || view===2 ? null : state.navTarget || (state.navFree ? '' : currentStop()?.id);
  const route = avoid => destination ? gemWalk(origin,destination,activeOptions(avoid)) : state.navFree&&!state.navExit ? findGemRoute(origin,origin) : gemExitWalk(origin,activeOptions(avoid));
  const baseline=route(false), alternate=route(true);
  const alert = baseline.legs.find(leg=>zoneSnapshot()[leg.zone]==='busy');
  const routeChanged = baseline.ids.join()!==alternate.ids.join() && alternate.cost<baseline.legs.reduce((total,leg)=>total+leg.minutes+(zoneSnapshot()[leg.zone]==='busy'?8:zoneSnapshot()[leg.zone]==='moderate'?3:0),0);
  const useAlternate=routeChanged&&Boolean(state.navAvoid||state.navAuto);
  return {origin, destination, baseline, alternate, alert, routeChanged, useAlternate, active:useAlternate?alternate:baseline};
}
function navResetView() {
  cancelWalkMotion();
  Object.assign(navUi,{layer:'',zoom:1,x:0,y:0,inspected:'',follow:false,arrived:''});
}
function navPoint(id, layer) {
  const node = walkNode(id);
  if (!node) return null;
  return node.layer===layer ? [node.x,node.y] : layer==='campus' ? node.campus : null;
}
function pathForMap(ids,layer) {
  return ids.reduce((path,id,index)=>{
    const point=navPoint(id,layer);
    if (!point) return path;
    const prior=ids[index-1];
    const crossesCampus=layer!=='campus'||gemNodes[id].layer==='campus'||gemNodes[prior]?.layer==='campus';
    return path + (prior&&crossesCampus&&navPoint(prior,layer) ? ' L ' : ' M ') + point.join(' ');
  },'');
}
function crowdPathsForMap(layer) {
  const zones=zoneSnapshot();
  return gemEdges.filter(([from,to,,zone])=>zones[zone]==='busy'&&gemNodes[from].layer===layer&&gemNodes[to].layer===layer)
    .map(([from,to])=>pathForMap([from,to],layer)).join(' ');
}
function fixedSites() {
  return ['gate2','bus','courtyard','ticket',...gemDoors,...gemExits,...collectionTargets(),...Object.keys(mapReferences),...atlasAreaList,...atlasStoredPlaces,...atlasDoors];
}
function walkDrawing(layer,data) {
  const {width,height}=gemLayers[layer];
  const active = data.active;
  const waypoints = [...new Set([...fixedSites(),...active.ids])].filter(id=>id!==data.origin && navPoint(id,layer));
  const next = active.legs[0]?.to;
  const location=motionPosition(layer,data);
  return `<div class="walk-world" style="aspect-ratio:${width}/${height}">
    ${atlasDrawing(layer)}
    <svg class="walk-lines" viewBox="0 0 ${width} ${height}" aria-hidden="true">
      <path class="story-busy-path" d="${crowdPathsForMap(layer)}"/>
      ${data.routeChanged?`<path class="alternate-line" d="${pathForMap((active===data.baseline?data.alternate:data.baseline).ids,layer)}"/>`:''}
      <path class="route-shadow" d="${pathForMap(active.ids,layer)}"/><path class="active-line" d="${pathForMap(active.ids,layer)}"/>
    </svg>
    ${waypoints.map(id=>{
      const [x,y]=navPoint(id,layer);
      const index=active.ids.indexOf(id);
      const style=id===next?'up-next':id===active.ids.at(-1)?'destination':gemExits.includes(id)?'site-exit':index>=0?'on-route':'landmark';
      const depth=style==='landmark' && !active.ids.includes(id) && !['gate2','bus','courtyard','ticket'].includes(id) ? (atlasAreaList.includes(id)||atlasDoors.includes(id)?' atlas-area-pin':' atlas-detail-pin') : '';
      const label=id===next?'Next':id===active.ids.at(-1)?'End':gemExits.includes(id)?id.slice(-1):id==='gate2'?'2':id==='bus'?'Bus':'';
      return `<button type="button" class="walk-pin ${style}${depth}" aria-label="${html(walkNode(id).name)}" aria-pressed="${navUi.inspected===id}" data-act="walk-pin" data-value="${id}" style="left:${x/width*100}%;top:${y/height*100}%"><span aria-hidden="true">${label}</span>${depth&&layer!=='gallery'? `<small aria-hidden="true">${html(walkNode(id).name)}</small>` : ''}</button>`;
    }).join('')}
    ${location?`<div class="walker" role="img" aria-label="Your location" style="left:${location[0]/width*100}%;top:${location[1]/height*100}%">
      <span class="walker-marker"><svg aria-hidden="true" viewBox="0 0 22 22"><path d="M11 3 17.8 17l-6.8-2.7L4.2 17Z" fill="#fff"/></svg></span><span class="walker-label">You</span></div>`:''}
  </div>`;
}
function walkSummary(data) {
  const {active,destination,alert,routeChanged,useAlternate}=data;
  const leg=active.legs[0];
  const turn=leg?gemTurn(state.previousPosition,leg):'';
  const door=active.ids.find((id,index)=>[...gemDoors,'boatExit','boatEntrance'].includes(id)&&gemNodes[active.ids[index+1]]?.layer==='campus');
  const arrival=gemNodes[active.ids.at(-1)];
  const browsing=state.navFree&&!state.navExit&&!destination;
  return `<div class="walk-summary">
    <div class="walk-direction"><span class="turn-icon" aria-hidden="true">${turn==='left'?'↰':turn==='right'?'↱':turn==='reverse'?'↶':'↑'}</span><div><div class="subtle">${browsing?'Free exploration':destination?'Navigation':'Way out'} · ${browsing?'Choose a destination':arrival?`${active.minutes} min walking`:'Route unavailable'}</div>
    <h3>${leg?gemInstruction(leg,turn):arrival?`At ${arrival.name}`:'Select another checkpoint'}</h3><p class="subtle">${arrival&&!browsing?`To ${arrival.name}${door?` via ${gemNodes[door].name}`:''}`:''}</p></div></div>
    ${alert ? `<div class="crowd-alert"><strong>${useAlternate?'Rerouted around':'Busy ahead ·'} ${crowdZones[alert.zone]}</strong><small>${crowdSource()}</small><p>${routeChanged?`The quieter route keeps ${destination?gemNodes[destination].name:'your exit'} and ${state.stepFree?'your step-free preference':'your planned stops'}. ${data.alternate.minutes} min walking.`:'The current route is the best available path for your preferences.'}</p>${routeChanged?chip(useAlternate?'Use original path':'Take quieter path','walk-avoid'):''}</div>`:''}
  </div>`;
}
function crowdPanel() {
  const zones=zoneSnapshot();
  const activity=Object.entries(crowdZones).filter(([id])=>zones[id]).map(([id,name])=>`<li><strong>${name}</strong><span data-level="${zones[id]}">${zones[id]}</span></li>`).join('');
  return `<section class="story-crowd" aria-labelledby="story-crowd-title"><div class="story-crowd-head"><div><h3 id="story-crowd-title">Campus &amp; gallery crowds</h3><p class="subtle" data-occupancy-status>${crowdSource()}</p></div><span class="story-step-label">${activity?'Signal available':'No signal'}</span></div>${activity?`<ul>${activity}</ul>`:'<p class="subtle">Try sample occupancy to see how Heru can route around a busy passage.</p>'}<div class="row">${chip(state.navSample?'Stop sample crowd feed':'Simulate busy passages','walk-sample','',state.navSample)}${chip('Auto-reroute','walk-auto','',Boolean(state.navAuto))}</div></section>`;
}
function refreshWalkReadout() {
  const current=main.querySelector('.walk-summary');
  if (!current) { announceDiscoveryPosition();return; }
  const data=walkRoutes();
  const source=main.querySelector('[data-occupancy-status]');
  const map=main.querySelector('.walk-map');
  const layer=navUi.layer||gemNodes[data.origin]?.layer||'campus';
  if (source) source.textContent=crowdSource();
  const crowd=main.querySelector('.story-crowd');
  if (crowd&&!crowd.contains(document.activeElement)) crowd.outerHTML=crowdPanel();
  if (!current.contains(document.activeElement)) current.outerHTML=walkSummary(data);
  if (map && !walkMotion.frame && !map.contains(document.activeElement)) {
    map.querySelector('.walk-world').outerHTML=walkDrawing(layer,data);
    refreshLocationMarker(data);
  }
  const notice=data.alert?`${data.useAlternate?'Rerouted around':'Busy ahead at'} ${crowdZones[data.alert.zone]}.`:'';
  if (notice!==navUi.crowdNotice && notice) status.textContent=notice;
  navUi.crowdNotice=notice;
}
function walkPanel() {
  const data=walkRoutes(), {active,destination}=data;
  const layer=navUi.layer || gemNodes[data.origin]?.layer || 'campus';
  const focused=walkNode(navUi.inspected);
  const fromLabel=view===0 ? 'Start at' : 'Set my checkpoint';
  const sourceChoices=view===0 ? gemArrivals : [...gemArrivals,...gemDoors,...collectionTargets()];
  const markerStatus=view===0 ? 'Route preview' : walkMotion.running ? 'Demo walk' : 'Checkpoint location';
  const canAdvance=active.legs.length && view!==0;
  const exits=state.navExit || view===2 || (!state.navFree&&!destination&&!state.navTarget);
  const targetOptions=[...new Set([...collectionTargets(),...atlasRoutable])].filter(id=>!state.stepFree || stop(id)?.access!==false);
  return panel(`<div class="section-head walk-head"><h2 id="walk-title" tabindex="-1">Navigate GEM</h2><span class="tag">${markerStatus}</span></div>
    ${navUi.arrived?`<p class="walk-arrival"><strong>Arrived at ${navUi.arrived}</strong></p>`: ''}
    ${walkSummary(data)}
    <div class="walk-top-actions row">${canAdvance?primary(walkMotion.running?'Pause demo walk':walkMotion.leg?'Resume demo walk':'Start demo walk','walk-play'):''}${!exits&&view!==0?chip('Find nearest exit','walk-exit'):''}${view===1?chip('Campus map','walk-campus'):''}${view===1&&!state.navFree?chip('Explore without the itinerary','walk-free'):''}</div>
    ${atlasSearch()}
    <fieldset><legend class="sr">Map level</legend><div class="row map-tabs">${Object.entries(gemLayers).map(([id,item])=>chip(item.label,'walk-layer',id,layer===id,'chip')).join('')}</div></fieldset>
    <div class="walk-map ${layer}" data-walk-map data-level="${layer}" aria-label="${gemLayers[layer].label} route map">${walkDrawing(layer,data)}
      <div class="map-controls">${chip('<span aria-hidden="true">+</span><span class="sr">Zoom in</span>','walk-zoom','in')}${chip('<span aria-hidden="true">−</span><span class="sr">Zoom out</span>','walk-zoom','out')}${chip('<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="6"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/></svg><span class="sr">Recenter</span>','walk-center')}</div>
      <div class="map-caption"><span>${gemLayers[layer].label}</span> <span class="atlas-zoom">100%</span></div>
    </div>
    ${atlasSheet(focused,navUi.inspected)}
    <div class="row walk-actions">${canAdvance&&!walkMotion.running?chip('Confirm next checkpoint','walk-advance'):''}${view!==0?chip('AR view','walk-ar'):''}${(state.navExit||state.navTarget||state.navFree)&&view===1&&!state.navFree?chip('Back to my itinerary','walk-resume'):''}</div>
    ${view===1?crowdPanel():''}
    ${view!==0?`<details class="walk-settings"><summary>Route options</summary><div class="form-grid">
       <label>${fromLabel}<select data-walk-setting="${view===0?'arrival':'position'}">${!sourceChoices.includes(data.origin)?`<option value="${data.origin}">${gemNodes[data.origin].name}</option>`:''}${sourceChoices.map(id=>`<option value="${id}" ${data.origin===id?'selected':''}>${gemNodes[id].name}</option>`).join('')}</select></label>
       ${view===1?`<label>Find a stop<select data-walk-setting="navTarget"><option value="">${state.navFree?'Browse without a destination':'My next stop'}</option>${targetOptions.map(id=>`<option value="${id}" ${state.navTarget===id?'selected':''}>${gemNodes[id].name}</option>`).join('')}</select></label>`:''}
    </div></details>`:''}
    ${active.legs.length?`<details class="walk-steps"><summary>All ${active.legs.length} walking steps</summary><ol class="step-list">${active.legs.map(leg=>`<li>${gemInstruction(leg)} <span class="subtle">· ${leg.minutes} min</span></li>`).join('')}</ol></details>`:''}
    ${atlasContext(layer)}
    <p class="subtle">Demo walk animates your marker. On site, confirm signed checkpoints to update your location.</p>`, 'walk-panel stack');
}
function transformWalk() {
  const world=main.querySelector('.walk-world');
  if (world) {
    world.style.transform=`translate(${navUi.x}px,${navUi.y}px) scale(${navUi.zoom})`;
    updateAtlasDetail(world.parentElement);
  }
}
function installMapPan() {
  const map=main.querySelector('[data-walk-map]');
  if (!map) return;
  refreshLocationMarker();
  const pointers=new Map();
  let pinch;
  let dragged=false;
  map.addEventListener('pointerdown',event=>{
    if (event.target.closest('.map-controls') || (event.pointerType!=='touch' && event.target.closest('button'))) return;
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (pointers.size===2) {
      const [a,b]=[...pointers.values()];
      pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom:navUi.zoom};
      dragged=true;
    } else dragged=false;
  });
  map.addEventListener('pointermove',event=>{
    if (!pointers.has(event.pointerId)) return;
    const previous=pointers.get(event.pointerId);
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if (pinch && pointers.size===2) {
      const [a,b]=[...pointers.values()];
      navUi.follow=false;
      applyAtlasZoom(map,pinch.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.distance),(a.x+b.x)/2,(a.y+b.y)/2);
    } else if (navUi.zoom>1 && (Math.abs(event.clientX-previous.x)+Math.abs(event.clientY-previous.y)>1 || dragged)) {
      dragged=true;
      navUi.follow=false;
      navUi.x+=event.clientX-previous.x;
      navUi.y+=event.clientY-previous.y;
      clampAtlasPan(map);
      transformWalk();
    }
  });
  for (const type of ['pointerup','pointercancel','pointerleave']) map.addEventListener(type,event=>{
    pointers.delete(event.pointerId);
    if (pointers.size<2) pinch=undefined;
  });
  map.addEventListener('click',event=>{
    if (!dragged) return;
    event.stopPropagation();
    dragged=false;
  },true);
  const search=main.querySelector('#atlas-search');
  search.addEventListener('input',()=>{main.querySelector('#atlas-results').innerHTML=atlasResultList(search.value)});
  search.addEventListener('keydown',event=>{
    if (event.key==='Escape') {
      search.value='';
      main.querySelector('#atlas-results').replaceChildren();
    }
    if (event.key==='Enter') main.querySelector('.atlas-result')?.click();
  });

}
function walkAction(act,value) {
  const redraw = (focus=focusNav) => {
    const open = Boolean(main.querySelector('.walk-settings[open]'));
    save();
    render(focus);
    if (open) main.querySelector('.walk-settings')?.setAttribute('open','');
  };
  switch(act) {
    case 'walk-open-discovery': document.querySelector('#gem-discovery-launcher')?.click();return;
    case 'walk-campus': window.dispatchEvent(new Event('horus-open-campus'));return;
    case 'walk-free': enterFreeExploration();return;
    case 'walk-play': return toggleDemoWalk();
    case 'walk-layer':
      Object.assign(navUi,{layer:value,zoom:1,x:0,y:0,inspected:'',follow:false});
      redraw(`[data-act="walk-layer"][data-value="${value}"]`); return;
    case 'walk-search-pick': return selectAtlasPlace(value);
    case 'walk-pin':
      navUi.inspected=value;
      redraw('#marker-info');
      main.querySelector('#marker-info')?.scrollIntoView({block:'nearest'}); return;
    case 'walk-close-place':
      navUi.inspected='';
      redraw(focusNav); return;
    case 'walk-drill':
      Object.assign(navUi,{layer:value,zoom:1,x:0,y:0,inspected:'',follow:false});
      redraw(`[data-act="walk-layer"][data-value="${value}"]`);
      main.querySelector('[data-walk-map]')?.scrollIntoView({block:'nearest'}); return;
    case 'walk-direct':
      navResetView();
      state.navTarget=value;
      state.navExit=false;
      redraw(); return;
    case 'walk-zoom': {
      const selected=placeDetails(navUi.inspected);
      const increment=value==='in'?.45:-.45;
      if (increment>0 && selected?.drill && selected.layer===navUi.layer && navUi.zoom+increment>=2.65) {
        walkAction('walk-drill',selected.drill); return;
      }
      applyAtlasZoom(main.querySelector('[data-walk-map]'),navUi.zoom+increment); return;
    }
    case 'walk-center':
      Object.assign(navUi,{layer:'',zoom:1.55,x:0,y:0,inspected:'',follow:true});
      redraw('[data-act="walk-center"]'); return;
    case 'walk-advance': {
      if (walkMotion.frame) return;
      const data=walkRoutes(), leg=data.active.legs[0];
      if (!leg) return;
      cancelWalkMotion();
      navUi.follow=true;
      navUi.layer='';
      redraw('[data-act="walk-advance"]');
      animateWalkLeg(data,leg,false); return;
    }
    case 'walk-exit': state.navExit=true; state.navTarget=''; navResetView(); redraw(); return;
    case 'walk-resume': {
      const returnStage=state.navFree?state.freeReturn:1;
      state.navExit=false;state.navTarget='';state.navFree=false;
      if (returnStage!==1) changeStage(returnStage);
      else { navResetView();redraw();jumpToWalk(); }
      return;
    }
    case 'walk-sample':
      cancelWalkMotion();
      state.navSample=!state.navSample;
      if (!state.navSample) state.navAvoid=false;
      redraw('[data-act="walk-sample"]'); return;
    case 'walk-auto':
      state.navAuto=!state.navAuto;
      state.navAvoid=false;
      cancelWalkMotion();redraw('[data-act="walk-auto"]');return;
    case 'walk-avoid': {
      const avoid=!walkRoutes().useAlternate;
      if (!avoid) state.navAuto=false;
      state.navAvoid=avoid;
      navResetView();redraw();return;
    }
    case 'walk-ar':
      if (walkMotion.running) { pauseDemoWalk(); redraw(); }
      return openCameraGuide();
  }
}

function jumpToWalk() {
  const heading=main.querySelector(focusNav);
  heading?.focus({preventScroll:true});
  heading?.scrollIntoView({block:'start'});
}

function enterFreeExploration(destination='') {
  if (destination && !gemNodes[destination]) return;
  if (!state.navFree) state.freeReturn=view;
  state.navFree=true;
  state.navTarget=destination;
  state.navExit=false;
  state.position=state.position||state.visited.at(-1)||state.arrival;
  changeStage(1);
  jumpToWalk();
}
