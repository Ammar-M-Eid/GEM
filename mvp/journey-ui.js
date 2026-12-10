'use strict';

const navUi = {layer:'', mapView:new URLSearchParams(location.search).get('view')==='3d'?'3d':'2d', zoom:1, x:0, y:0, inspected:'', feed:null, follow:false, arrived:''};
const focusNav = '#walk-title';
let occupancyTimer=0;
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
const activeOptions = avoid => ({
  stepFree:state.stepFree,
  zones:zoneSnapshot(),
  avoid,
  closedLifts:[...new Set([...(state.closedLifts??[]),...(state.lift?['lift']:[])])]
});

function zoneSnapshot() {
  if (navUi.feed && Date.now() - navUi.feed.updated < 90000) return navUi.feed.zones;
  if (!state.navSample) return {};
  const layer=gemNodes[state.position||state.arrival]?.layer;
  return layer==='campus'?{campus:'busy',concourse:'busy'}:{concourse:'busy'};
}
function crowdSource() {
  if (navUi.feed && Date.now() - navUi.feed.updated < 90000) return 'Unverified crowd data';
  if (state.navSample) return 'Simulated crowd sample';
  return 'No live crowd data';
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
  occupancyTimer=window.setInterval(update,30000);
}
function stopOccupancyFeed() {
  window.clearInterval(occupancyTimer);
  occupancyTimer=0;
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
  Object.assign(navUi,{layer:'',mapView:'2d',zoom:1,x:0,y:0,inspected:'',follow:false,arrived:''});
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
function campusAccessKey() {
  const key=siteMaps.gates.points.map(([number,name,, ,detail])=>
    `<li><strong>${html(name)}</strong>${detail?`<span>${html(detail)}</span>`:''}</li>`
  ).join('');
  return `<details class="campus3d-access-key"><summary>Gates &amp; access key · 10 numbered markers</summary>
    <ol>${key}</ol>
    <p class="subtle">The source calls marker 10 “Bus pickup (not a gate).” Gate 7′ is listed for the Conservation Centre, but has no plotted marker.</p>
    <p class="subtle">Marker names and locations are from the supplied CamScanner access sheet, p. 9. Follow current venue signs.</p>
  </details>`;
}
function campus3dDrawing(data) {
  const {width,height}=gemLayers.campus;
  const active=data.active;
  const location=motionPosition('campus',data);
  const gates=siteMaps.gates.points.filter(([, ,x,y])=>x!==null&&y!==null).map(([number,name,x,y,detail])=>{
    const id=number==='2'?'gate2':number==='10'?'bus':`ref${number}`;
    const selected=navUi.inspected===id;
    return `<button type="button" class="campus3d-gate" data-marker="${number}" data-act="walk-pin" data-value="${id}" aria-label="${html(name)}${detail?`. ${html(detail)}`:''}" aria-pressed="${selected}" title="${html(name)}" style="left:${x/width*100}%;top:${y/height*100}%">${number}</button>`;
  }).join('');
  return `<div class="walk-world campus3d-world" style="aspect-ratio:${width}/${height}">
    <div class="campus3d-plane">
      ${atlasDrawing('campus')}
      <svg class="walk-lines" viewBox="0 0 ${width} ${height}" aria-hidden="true">
        <path class="story-busy-path" d="${crowdPathsForMap('campus')}"/>
        ${data.routeChanged?`<path class="alternate-line" d="${pathForMap((active===data.baseline?data.alternate:data.baseline).ids,'campus')}"/>`:''}
        <path class="route-shadow" d="${pathForMap(active.ids,'campus')}"/>
        <path class="active-line" d="${pathForMap(active.ids,'campus')}"/>
      </svg>
      ${gates}
      ${location?`<div class="walker" role="img" aria-label="Simulated position" style="left:${location[0]/width*100}%;top:${location[1]/height*100}%"><span class="walker-marker"><svg aria-hidden="true" viewBox="0 0 22 22"><path d="M11 3 17.8 17l-6.8-2.7L4.2 17Z" fill="#fff"/></svg></span><span class="walker-label">Demo position</span></div>`:''}
    </div>
    <div class="campus3d-note"><strong>Illustrative 3D overview</strong> · Not to scale. Route and demo position are simulated.</div>
  </div>`;
}
function walkDrawing(layer,data) {
  if (layer==='campus'&&navUi.mapView==='3d') return campus3dDrawing(data);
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
      const gateNumber=id==='gate2'?'2':id==='bus'?'10':/^ref(\d+)$/.test(id)?id.slice(3):'';
      const isGate=Boolean(gateNumber);
      const style=id===next?'up-next':id===active.ids.at(-1)?'destination':gemExits.includes(id)?'site-exit':isGate?'site-gate':index>=0?'on-route':'landmark';
      const depth=style==='landmark' && !active.ids.includes(id) && !['gate2','bus','courtyard','ticket'].includes(id) ? (atlasAreaList.includes(id)||atlasDoors.includes(id)?' atlas-area-pin':' atlas-detail-pin') : '';
      const label=id===next?'Next':id===active.ids.at(-1)?'End':gemExits.includes(id)?id.slice(-1):gateNumber;
      const markerAttr=isGate?` data-marker="${gateNumber}"`:'';
      return `<button type="button" class="walk-pin ${style}${depth}"${markerAttr} aria-label="${html(walkNode(id).name)}" aria-pressed="${navUi.inspected===id}" data-act="walk-pin" data-value="${id}" style="left:${x/width*100}%;top:${y/height*100}%"><span aria-hidden="true">${label}</span>${depth&&layer!=='gallery'? `<small aria-hidden="true">${html(walkNode(id).name)}</small>` : ''}</button>`;
    }).join('')}
    ${location?`<div class="walker" role="img" aria-label="Simulated position" style="left:${location[0]/width*100}%;top:${location[1]/height*100}%">
      <span class="walker-marker"><svg aria-hidden="true" viewBox="0 0 22 22"><path d="M11 3 17.8 17l-6.8-2.7L4.2 17Z" fill="#fff"/></svg></span><span class="walker-label">Demo position</span></div>`:''}
  </div>`;
}
function walkSummary(data) {
  const {active,destination,alert,routeChanged,useAlternate,origin}=data;
  const leg=active.legs[0];
  const turn=leg?gemTurn(state.previousPosition,leg):'';
  const door=active.ids.find((id,index)=>[...gemDoors,'boatExit','boatEntrance'].includes(id)&&gemNodes[active.ids[index+1]]?.layer==='campus');
  const arrival=gemNodes[active.ids.at(-1)];
  const browsing=state.navFree&&!state.navExit&&!destination;
  const blocked=Boolean(destination&&active.legs.length===0&&origin!==destination);
  const transfers=[...new Set(active.legs.filter(leg=>leg.stairs||gemNodes[leg.from].layer!==gemNodes[leg.to].layer)
    .map(leg=>leg.stairs?'Stairs':leg.zone==='lift'?'Elevator A':leg.zone==='liftAlt'?'Elevator B':leg.zone==='ramp'?'Ramp':''))].filter(Boolean);
  return `<div class="walk-summary">
    <div class="walk-direction"><span class="turn-icon" aria-hidden="true">${turn==='left'?'↰':turn==='right'?'↱':turn==='reverse'?'↶':'↑'}</span><div><div class="subtle">${browsing?'Free exploration':destination?'Navigation':'Way out'} · ${browsing?'Choose a destination':arrival?`${active.minutes} min walking`:'Route unavailable'}</div>
    <h3>${blocked?'No feasible simulated route':leg?gemInstruction(leg,turn):arrival?`At ${arrival.name}`:'Select another checkpoint'}</h3><p class="subtle">${blocked?'Ask museum staff for an accessible route. Do not rely on this preview for live directions.':arrival&&!browsing?`To ${arrival.name}${door?` via ${gemNodes[door].name}`:''}`:''}</p></div></div>
   ${active.ids.length&&destination?`<p class="route-access"><strong>${state.stepFree?'Step-free route':'Standard route'}</strong>${transfers.length?` · ${transfers.join(' · ')}`:''}</p>`:''}
   ${state.visitDemo?.events?.liftClosure&&destination?`<div class="crowd-alert"><strong>Lift closed · simulated event</strong><small>Sample map event · not a live venue update</small><p>${state.stepFree?'The route uses the alternate lift shown on this demo map.':'The route was recalculated around the closed lift.'}</p></div>`:''}
   ${state.visitDemo?.needsStaff?`<div class="notice" role="alert"><strong>No feasible simulated route.</strong> Ask museum staff for an accessible route. Do not rely on this preview for live directions.</div>`:''}
   ${alert ? `<div class="crowd-alert"><strong>${useAlternate?'Rerouted around':'Busy ahead ·'} ${crowdZones[alert.zone]}</strong><small>${crowdSource()}</small><p>${routeChanged?`The quieter route keeps ${destination?gemNodes[destination].name:'your exit'} and ${state.stepFree?'your step-free preference':'your planned stops'}. ${data.alternate.minutes} min walking.`:'No suitable quieter route is available. Try this stop later or choose another next stop.'}</p>${routeChanged?chip(useAlternate?'Use original path':'Take quieter path','walk-avoid'):''}</div>`:''}
  </div>`;
}
function crowdPanel() {
  const zones=zoneSnapshot();
  const activity=Object.entries(crowdZones).filter(([id])=>zones[id]).map(([id,name])=>`<li><strong>${name}</strong><span data-level="${zones[id]}">${zones[id]}</span></li>`).join('');
  const signal=navUi.feed&&Date.now()-navUi.feed.updated<90000?'Unverified data':state.navSample?'Sample active':'No live signal';
  return `<section class="story-crowd" aria-labelledby="story-crowd-title"><div class="story-crowd-head"><div><h3 id="story-crowd-title">Crowd preview</h3><p class="subtle" data-occupancy-status>${crowdSource()}</p></div><span class="story-step-label">${signal}</span></div>${activity?`<ul>${activity}</ul>`:'<p class="subtle">Simulate a busy passage to preview an alternate route. Crowd information is not verified for current conditions.</p>'}<div class="row">${chip(state.navSample?'Stop crowd sample':'Simulate busy passages','walk-sample','',state.navSample)}${chip('Auto-reroute','walk-auto','',Boolean(state.navAuto))}</div></section>`;
}
function navigationTechnology() {
  return `<details class="technology-overview"><summary>How crowd mapping and navigation are designed</summary>
    <div class="technology-current"><span class="tag">In this preview</span><p>This mobile web MVP uses a hand-authored sample map graph, weighted Dijkstra routing, accessibility filters, simulated crowd and lift events, and manually confirmed demo checkpoints. It does not scan BLE, read phone motion sensors, or receive live occupancy data. Venue geometry and routes are not verified.</p></div>
    <h3>Planned mixed approach for GEM</h3>
    <ol class="technology-layers">
      <li><strong>Map foundation</strong><span>Authorized BIM/CAD plans become visitor vector maps and a multi-floor navigation graph, stored with spatial data in PostGIS and rendered with MapLibre.</span></li>
      <li><strong>Indoor position</strong><span>BLE signal fingerprints with WKNN estimate position; phone IMU PDR tracks movement between readings. A Particle Filter and map matching combine these with walkable paths. BLE, barometer and map constraints help confirm floor changes.</span></li>
      <li><strong>Adaptive routes</strong><span>A* scores time, crowding, queues, access needs and closures on a weighted graph. A closed lift or corridor is removed from usable edges and the route is recalculated. OR-Tools can optimize multi-stop itineraries.</span></li>
      <li><strong>Crowd intelligence</strong><span>A museum-side WiFi Radar service could estimate aggregate occupancy by zone, including visitors who never open Horus. Compare it with independent headcounts to validate coverage, accuracy and update latency in crowded and quiet periods.</span></li>
      <li><strong>Service stack</strong><span>Flutter with native phone sensors, MapLibre, FastAPI, PostGIS and WebSockets connect maps, positioning, operations updates and the visitor app.</span></li>
    </ol>
    <p class="subtle">These are deployment design choices, not active integrations in this preview. The supplied accuracy figures are targets, not GEM field-test results; official plans, sensor permission and a radio survey are still required.</p>
  </details>`;
}
function refreshWalkReadout() {
  const current=main.querySelector('.walk-summary');
  if (!current) { announceDiscoveryPosition();return; }
  const data=walkRoutes();
  const source=main.querySelector('[data-occupancy-status]');
  const map=main.querySelector('.walk-map');
  const stack=main.querySelector('.floor-stack');
  const layer=navUi.layer||gemNodes[data.origin]?.layer||'campus';
  if (source) source.textContent=crowdSource();
  const crowd=main.querySelector('.story-crowd');
  if (crowd&&!crowd.contains(document.activeElement)) crowd.outerHTML=crowdPanel();
  if (!current.contains(document.activeElement)) current.outerHTML=walkSummary(data);
  if (map && !walkMotion.frame && !map.contains(document.activeElement)) {
    const world=map.querySelector('.walk-world');
    if (world) world.outerHTML=walkDrawing(layer,data);
    refreshLocationMarker(data);
  }
  if (stack) stack.outerHTML=floorStackDrawing(layer,data);
  const notice=data.alert?`${data.useAlternate?'Rerouted around':'Busy ahead at'} ${crowdZones[data.alert.zone]}.`:'';
  if (notice!==navUi.crowdNotice && notice) status.textContent=notice;
  navUi.crowdNotice=notice;
}
function walkPanel() {
  const data=walkRoutes(), {active,destination}=data;
  const layer=navUi.layer || gemNodes[data.origin]?.layer || 'campus';
  const focused=walkNode(navUi.inspected);
  const fromLabel=view===0 ? 'Start at' : 'Choose a starting point';
  const sourceChoices=view===0 ? gemArrivals : [...gemArrivals,...gemDoors,...collectionTargets(),'firstGallery','liftSecond','galleryEntry'];
  const markerStatus=view===0?'Route preview':walkMotion.running?'Simulated walk':!state.position?'Approximate start':state.positionSource==='checkpoint'?'Confirmed checkpoint':'Selected or simulated position';
  const canAdvance=active.legs.length && view!==0;
  const exits=state.navExit || view===2 || (!state.navFree&&!destination&&!state.navTarget);
  const targetOptions=[...new Set([...collectionTargets(),...atlasRoutable])].filter(id=>!state.stepFree || stop(id)?.access!==false);
  const shortLayerLabels={campus:'Campus',hall:'Ground',first:'Floor 1',second:'Floor 2',gallery:'Floor 3',tut:'Tutankhamun',boats:'Boats'};
  const routeChips=view===1&&!state.navFree&&state.plan.length
    ? `<div class="walk-route-strip" aria-label="Planned route progress">${state.plan.map((id,idx)=>{
        const done=state.visited.includes(id);
        const next=!done&&currentStop()?.id===id;
        return `<span class="walk-stop-pill${done?' is-done':next?' is-next':''}">${idx+1}. ${html(stop(id)?.name??id)}</span>`;
      }).join('')}</div>`
    : '';
  const autoDemo=Boolean(state.visitDemo?.active && view===1);
  const inside=['hall','first','second','gallery'].includes(layer);
  const viewToggle=(inside||layer==='campus')?`<div class="map-view-toggle" role="group" aria-label="Map view">${[['2d','2D'],['3d',inside?'3D floors':'3D']].map(([id,label])=>`<button type="button" data-act="walk-map-view" data-value="${id}" aria-pressed="${navUi.mapView===id}">${label}</button>`).join('')}</div>`:'';
  const drawing=inside&&navUi.mapView==='3d'?floorStackDrawing(layer,data):walkDrawing(layer,data);
  return panel(`<div class="section-head walk-head"><h2 id="walk-title" tabindex="-1">Active route map</h2><div class="row"><span class="tag">${markerStatus}</span>${autoDemo?`<span class="tag">${html(gemLayers[layer].label)}</span>`:chip('Blueprints','walk-blueprints')}</div></div>
    ${navUi.arrived?`<p class="walk-arrival"><strong>Arrived at ${navUi.arrived}</strong></p>`: ''}
    ${!autoDemo&&view===1&&!state.position?`<div class="position-fallback"><label>${fromLabel}<select data-walk-setting="position"><option value="">Approximate · ${gemNodes[data.origin].name}</option>${sourceChoices.map(id=>`<option value="${id}">${gemNodes[id].name}</option>`).join('')}</select></label><small>Pick a nearby landmark or open a checkpoint link to improve the estimate.</small></div>`:''}
    ${autoDemo?'':`<div class="map-toolbar map-toolbar-compact">
      <div class="map-floor-pills" role="group" aria-label="Map level">${Object.entries(gemLayers).map(([id,item])=>`<button type="button" class="chip" data-act="walk-layer" data-value="${id}" aria-pressed="${layer===id}">${html(shortLayerLabels[id]??item.label)}</button>`).join('')}</div>
      ${viewToggle}
    </div>`}
    ${inside&&navUi.mapView==='3d'?drawing:`<div class="walk-map ${layer}" data-walk-map data-level="${layer}" data-view="${layer==='campus'?navUi.mapView:'2d'}" aria-label="Illustrative ${gemLayers[layer].label} route map">${drawing}
      <div class="map-controls">${chip('<span aria-hidden="true">+</span><span class="sr">Zoom in</span>','walk-zoom','in')}${chip('<span aria-hidden="true">−</span><span class="sr">Zoom out</span>','walk-zoom','out')}${chip('Recenter','walk-center')}</div>
      <div class="map-caption"><span>${gemLayers[layer].label} · Simulated</span> <span class="atlas-zoom">100%</span></div>
    </div>`}
    ${inside?floorContents(layer):''}
    ${atlasSheet(focused,navUi.inspected)}
    ${walkSummary(data)}
    ${routeChips}
    ${autoDemo?'':`<div class="walk-top-actions row">${canAdvance?primary(walkMotion.running?'Pause demo walk':walkMotion.leg?'Resume demo walk':'Start automatic demo walk','walk-play'):''}${canAdvance&&!walkMotion.running?chip('Step once','walk-advance'):''}</div>`}
    ${canAdvance?`<p class="subtle walk-sim-note">Simulated indoor location, queues, and operational events advance automatically; no live indoor tracking is active.</p>`:''}
    ${autoDemo?'':atlasSearch()}
    ${!autoDemo&&layer==='campus'?campusAccessKey():''}
     ${view!==0&&!autoDemo?`<details class="walk-more"><summary>More navigation options</summary><div class="row">
       ${!exits?chip('Find nearest exit','walk-exit'):''}
       ${chip('Open blueprints','walk-blueprints')}
       ${view===1&&!state.navFree?chip('Explore without the itinerary','walk-free'):''}
       ${view!==0?chip('AR view','walk-ar'):''}
       ${(state.navExit||state.navTarget||state.navFree)&&view===1&&!state.navFree?chip('Back to my itinerary','walk-resume'):''}
     </div></details>`:''}
     ${view===1&&!autoDemo?`<details class="walk-crowd"><summary>Crowd information</summary>${crowdPanel()}</details>`:''}
    ${view!==0&&!autoDemo?`<details class="walk-settings"><summary>Route options</summary><div class="form-grid">
       <label>${fromLabel}<select data-walk-setting="${view===0?'arrival':'position'}">${!sourceChoices.includes(data.origin)?`<option value="${data.origin}">${gemNodes[data.origin].name}</option>`:''}${sourceChoices.map(id=>`<option value="${id}" ${data.origin===id?'selected':''}>${gemNodes[id].name}</option>`).join('')}</select></label>
       ${view===1?`<label>Find a stop<select data-walk-setting="navTarget"><option value="">${state.navFree?'Browse without a destination':'My next stop'}</option>${targetOptions.map(id=>`<option value="${id}" ${state.navTarget===id?'selected':''}>${gemNodes[id].name}</option>`).join('')}</select></label>`:''}
    </div></details>`:''}
    ${active.legs.length?`<details class="walk-steps"><summary>All ${active.legs.length} walking steps</summary><ol class="step-list">${active.legs.map(leg=>`<li>${gemInstruction(leg)} <span class="subtle">· ${leg.minutes} min</span></li>`).join('')}</ol></details>`:''}
    ${autoDemo?'':navigationTechnology()}
    ${autoDemo?'':atlasContext(layer)}
     <p class="map-accuracy-note">Simulated prototype route map, not a verified venue map. Location, queues, and lift events are simulated; follow official museum signage on site.</p>`, 'walk-panel stack');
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
  if (search) {
    search.addEventListener('input',()=>{
      for (const button of main.querySelectorAll('[data-act="walk-category"]')) button.setAttribute('aria-pressed','false');
      main.querySelector('#atlas-results').innerHTML=atlasResultList(search.value);
    });
    search.addEventListener('keydown',event=>{
      if (event.key==='Escape') {
        search.value='';
        main.querySelector('#atlas-results').replaceChildren();
      }
      if (event.key==='Enter') main.querySelector('.atlas-result')?.click();
    });
  }

}
function walkAction(act,value) {
  const redraw = (focus=focusNav) => {
    const openDetails=[...main.querySelectorAll('details[open]')].map(details=>details.className);
    save();
    render(focus);
    for (const className of openDetails) main.querySelector(`details.${className.split(' ').join('.')}`)?.setAttribute('open','');
  };
  switch(act) {
    case 'walk-blueprints':
    case 'walk-open-discovery':
    case 'walk-campus': openBlueprintsDialog();return;
    case 'walk-category': {
      const search=main.querySelector('#atlas-search');
      if (search) search.value='';
      for (const button of main.querySelectorAll('[data-act="walk-category"]')) button.setAttribute('aria-pressed',String(button.dataset.value===value));
      const results=main.querySelector('#atlas-results');
      if (results) results.innerHTML=atlasResultList('',value==='all'?'':value);
      status.textContent=value==='all'?'Showing all mapped places.':`Showing ${{collections:'collection',food:'food and shop',services:'service',outdoors:'open-air'}[value]??'mapped'} places.`;
      return;
    }
    case 'walk-free': enterFreeExploration();return;
    case 'walk-play': return toggleDemoWalk();
    case 'walk-layer':
      if (!Object.hasOwn(gemLayers,value)) return;
      Object.assign(navUi,{layer:value,zoom:1,x:0,y:0,inspected:'',follow:false});
      redraw(`[data-act="walk-layer"][data-value="${value}"]`); return;
    case 'walk-map-view':
      if (!['2d','3d'].includes(value)) return;
      Object.assign(navUi,{mapView:value,zoom:1,x:0,y:0,inspected:'',follow:false});
      redraw(`[data-act="walk-map-view"][data-value="${value}"]`);
      return;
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
      const returnMode=!state.navFree?state.duringVisit?.returnMode:'';
      state.navExit=false;state.navTarget='';state.navFree=false;
      if (returnStage!==1) changeStage(returnStage);
      else if (returnMode&&Object.hasOwn(visitModes,returnMode)) {
        state.duringVisit.mode=returnMode;
        state.duringVisit.returnMode='';
        navResetView();save();render('top');
      }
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
      cancelWalkMotion();redraw('.crowd-alert [data-act="walk-avoid"]');return;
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
