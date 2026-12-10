'use strict';

(() => {
  const {layers,periods}=gemDiscovery;
  const icons={
    museum:'M3 10 12 4l9 6M4 19h16M6 10v7m4-7v7m4-7v7m4-7v7',
    boat:'M3 14h18l-3 5H6zM11 14V5l6 7h-6M3 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1',
    dining:'M5 3v6a3 3 0 0 0 6 0V3M8 3v18M18 3c-2 3-3 5-3 9h4M19 3v18',
    landmark:'M4 19h16M6 16h12M9 16l1-9h4l1 9M10 7l2-3 2 3',
    garden:'M12 20v-7m0 3C6 16 4 12 4 7c6 0 8 3 8 6m0 2c6 0 8-4 8-9-5 0-8 3-8 7',
    entrance:'M10 4h9v16h-9M3 12h12m-4-4 4 4-4 4',
    parking:'M8 20V4h6a4 4 0 0 1 0 8H8',
    stairs:'M3 19h5v-5h5V9h5V4h3',
    shop:'M5 8h14l2 12H3zM9 9V6a3 3 0 0 1 6 0v3',
    info:'M12 10v7m0-10h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
    restroom:'M5 4h.01M5 8v5m0 0-1 7m1-7 1 7M16 4h.01m0 4-3 6h6l-3-6zm-1 6v6m2-6v6M10 3v18',
    medical:'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
    facility:'M4 7h16v13H4zM9 7V4h6v3m-3 4v5m-2-2h4',
    lift:'M5 3h14v18H5zM8 10l2-2 2 2m0 4 2 2 2-2',
    access:'M12 4h.01M11 7l1 6h5l2 5m-8-5a4 4 0 1 0 4 5',
    plus:'M12 5v14M5 12h14',
    minus:'M5 12h14',
    reset:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    close:'m6 6 12 12M18 6 6 18'
  };
  function icon(name,size=20) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
  }
  const makeButton=(action,label,symbol)=>`<button type="button" data-discovery-action="${action}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`;
  const escapeHtml=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const launcher=document.createElement('button');
  launcher.type='button';
  launcher.id='gem-discovery-launcher';
  launcher.setAttribute('aria-label','Open GEM discovery map');
  launcher.setAttribute('title','GEM discovery map');
  launcher.setAttribute('aria-haspopup','dialog');
  launcher.setAttribute('aria-controls','gem-discovery-dialog');
  const campus=layers.campus;
  launcher.innerHTML=`<svg viewBox="86 92 690 690" aria-hidden="true"><path class="gem-discovery-outline" d="${campus.boundary}"/>${campus.zones.map(zone=>`<polygon class="gd-fill-${zone.kind}" points="${zone.polygon}"/>`).join('')}
    <svg x="385" y="378" width="122" height="122" viewBox="0 0 24 24" class="gd-thumb-icon"><path d="${icons.museum}"/></svg>
    <svg x="140" y="303" width="108" height="108" viewBox="0 0 24 24" class="gd-thumb-icon"><path d="${icons.boat}"/></svg>
    <svg x="507" y="555" width="104" height="104" viewBox="0 0 24 24" class="gd-thumb-icon"><path d="${icons.garden}"/></svg></svg>`;
  const overlay=document.createElement('dialog');
  overlay.id='gem-discovery-dialog';
  overlay.setAttribute('aria-labelledby','gem-discovery-title');
  overlay.innerHTML=`<header class="gd-header"><div><h2 id="gem-discovery-title">Discover GEM</h2><p>Schematic map · not to scale</p></div>${makeButton('close','Close discovery map','close')}</header>
    <div class="gd-tabs" role="group" aria-label="Discovery map sections">${Object.entries(layers).map(([id,layer])=>`<button type="button" data-discovery-layer="${id}" aria-pressed="${id==='campus'}">${layer.title}</button>`).join('')}</div>
    <div class="gd-viewport" aria-label="Discovery map. Use arrow keys to pan and plus or minus to zoom." tabindex="0">
      <div class="gd-world"></div>
      <div class="gd-map-controls" role="group" aria-label="Discovery map controls">${makeButton('zoom-in','Zoom in','plus')}${makeButton('zoom-out','Zoom out','minus')}${makeButton('fit','Fit map','reset')}</div>
      <span class="gd-zoom-value" aria-hidden="true">100%</span><button class="gd-location-label" type="button" data-discovery-action="location"></button>
      <div class="gd-walk-controls" hidden><button type="button" data-discovery-action="play"></button><button type="button" data-discovery-action="checkpoint">Confirm checkpoint</button></div>
    </div>
    <section class="gd-crowd" hidden><div><strong></strong><small></small></div><button type="button" data-discovery-action="avoid"></button></section><aside class="gd-info" aria-label="Place information" aria-live="polite"></aside>`;
  document.body.append(launcher,overlay);
  const viewport=overlay.querySelector('.gd-viewport');
  const world=overlay.querySelector('.gd-world');
  const info=overlay.querySelector('.gd-info');
  const zoomValue=overlay.querySelector('.gd-zoom-value');
  const display={layer:'campus',zoom:1,x:0,y:0,detail:0,selected:'',closing:false};
  const linkedStops={building:'internal',boatsSection:'boatEntrance',mainHall:'atrium',stairsZone:'stair',glassHall:'sanElHagar',ticketArea:'ticket',galleryOverview:'galleryEntry'};
  const campusThumb=launcher.innerHTML;
  let snapshot=discoveryPosition();
  let thumbLevel='';
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const resolutionLimits=[1.35,2.05];
  let restoreFocus=null;
  let savedScroll=null;
  let activeAnimation=null;
  const neutralGallery={id:'galleryOverview',name:'Main Galleries',x:532,y:349,icon:'museum',worldZoom:1.4,
    description:'The Main Galleries map shows 12 numbered galleries. Zoom in to see the gallery outlines, and zoom closer for the era and theme labels.'};

  function currentLayer() { return layers[display.layer]; }
  function discoveryPlanPlaces() {
    const current=currentLayer();
    const sourcePlaces=[...current.zones,...current.places];
    const sourceIds=new Set(sourcePlaces.map(place=>linkedStops[place.id]??place.id));
    const occupied=sourcePlaces.filter(place=>!place.detail);
    const offsets=[[0,0],[0,65],[0,-65],[65,0],[-65,0],[65,65],[-65,65],[65,-65],[-65,-65]];
    return snapshot.plan.flatMap(id=>{
      const node=gemNodes[id];
      const item=stop(id);
      if (!node||!item||node.layer!==display.layer||sourceIds.has(id)) return [];
      const [dx,dy]=offsets.find(([dx,dy])=>{
        const x=node.x+dx, y=node.y+dy;
        return x>30&&x<current.width-30&&y>30&&y<current.height-30&&occupied.every(place=>Math.hypot(x-place.x,y-place.y)>=60);
      })??offsets[0];
      const marker={id,name:item.name,x:node.x+dx,y:node.y+dy,icon:'museum',description:demoStopDescriptions[id]??item.area,detail:0,tether:dx||dy?node:null};
      occupied.push(marker);
      return [marker];
    });
  }
  function planNumbers(id) {
    if (display.layer==='campus' && ['building','boatsSection'].includes(id)) {
      return snapshot.plan.flatMap((stopId,index)=>{
        const layer=gemNodes[stopId]?.layer;
        return (id==='boatsSection'?layer==='boats':['hall','gallery','tut'].includes(layer))?[index+1]:[];
      });
    }
    const index=snapshot.plan.indexOf(linkedStops[id]??id);
    return index<0?[]:[index+1];
  }
  function findPlace(id) {
    const {zones,places}=currentLayer();
    return id===neutralGallery.id?neutralGallery:[...zones,...places,...discoveryPlanPlaces()].find(place=>place.id===id);
  }
  function displayPosition() {
    return snapshot.projections[display.layer];
  }
  function updateDiscoveryMarkers() {
    const current=snapshot.level in layers?snapshot.level:'campus';
    if (thumbLevel!==current) {
      const layer=layers[current];
      launcher.innerHTML=current==='campus'?campusThumb:`<svg viewBox="0 0 ${layer.width} ${layer.height}" aria-hidden="true"><path class="gem-discovery-outline" d="${layer.boundary}"/>${layer.zones.map(zone=>`<polygon class="gd-fill-${zone.kind}" points="${zone.polygon}"/>`).join('')}</svg>`;
      launcher.querySelector('svg').insertAdjacentHTML('beforeend','<circle class="gd-thumb-you" r="28" hidden/>');
      thumbLevel=current;
    }
    const small=launcher.querySelector('.gd-thumb-you');
    const thumbPoint=snapshot.projections[current];
    small.toggleAttribute('data-position-hidden',!thumbPoint);
    small.removeAttribute('hidden');
    if (thumbPoint) { small.setAttribute('cx',thumbPoint[0]);small.setAttribute('cy',thumbPoint[1]); }
    if (!overlay.open) return;
    const here=world.querySelector('.gd-you');
    const path=world.querySelector('.gd-active-route');
    const point=displayPosition();
    if (!here||!path) return;
    here.hidden=!point;
    if (point) {
      const {width,height}=currentLayer();
      here.style.left=`${point[0]/width*100}%`;
      here.style.top=`${point[1]/height*100}%`;
    }
    const route=pathForMap(snapshot.route,display.layer);
    if (path.getAttribute('d')!==route) path.setAttribute('d',route);
    const busyPath=world.querySelector('.story-busy-path');
    const busy=crowdPathsForMap(display.layer);
    if (busyPath.getAttribute('d')!==busy) busyPath.setAttribute('d',busy);
    const crowd=overlay.querySelector('.gd-crowd');
    crowd.hidden=!snapshot.crowdName;
    if (snapshot.crowdName) {
      crowd.querySelector('strong').textContent=`${snapshot.avoiding?'Rerouted around':'Busy ahead ·'} ${snapshot.crowdName}`;
      crowd.querySelector('small').textContent=crowdSource();
      const reroute=crowd.querySelector('button');
      reroute.hidden=!snapshot.canAvoid;
      reroute.textContent=snapshot.avoiding?'Use original path':'Take quieter path';
    }
    const location=overlay.querySelector('.gd-location-label');
    const label=`${snapshot.moving?'Demo position':snapshot.confirmed?'Current checkpoint':'Arrival preview'} · ${snapshot.positionName??'Gate 2'}`;
    if (location.textContent!==label) location.textContent=label;
    const controls=overlay.querySelector('.gd-walk-controls');
    controls.hidden=snapshot.route.length<2;
    const play=controls.querySelector('[data-discovery-action="play"]');
    const playLabel=snapshot.playing?'Pause demo walk':'Start demo walk';
    if (play.textContent!==playLabel) play.textContent=playLabel;
    controls.querySelector('[data-discovery-action="checkpoint"]').disabled=snapshot.moving;
  }
  function renderLayer() {
    const {title,boundary,roads,width,height,zones,places}=currentLayer();
    const shapes=zones.map(zone=>{
      const label=zone.period?zone.name.slice(-2):'';
      const text=label?`<text class="gd-gallery-number" x="${zone.x}" y="${zone.y+23}">${label}</text><text class="gd-gallery-theme" x="${zone.x}" y="${zone.y+41}">${zone.theme}</text>`:'';
      return `<g data-gd-show="${zone.detail}"><polygon class="gd-fill-${zone.kind}" points="${zone.polygon}"/>${text}</g>`;
    }).join('');
    const markers=[...zones,...places,...discoveryPlanPlaces()];
    if (display.layer==='gallery') markers.push(neutralGallery);
    world.innerHTML=`<svg class="gd-ground" viewBox="0 0 ${width} ${height}" aria-label="${title} schematic plan" role="img">
      ${roads?.map(d=>`<path class="gd-road-border" d="${d}"/><path class="gd-road" d="${d}"/>`).join('')??''}
      <path class="gem-discovery-outline" d="${boundary}"/>${shapes}<path class="story-busy-path" d=""/><path class="gd-active-route" d=""/>
      ${markers.filter(place=>place.tether).map(place=>`<path class="gd-plan-tether" d="M${place.tether.x} ${place.tether.y}L${place.x} ${place.y}"/>`).join('')}</svg>
      ${markers.map(place=>{const badges=planNumbers(place.id);return `<button type="button" class="gd-pin gd-kind-${place.icon}${badges.length?' gd-visit-stop':''}${place.period?' gd-gallery-pin':''}" data-discovery-place="${place.id}" data-gd-show="${place.detail??0}"${place.worldZoom?' data-gd-only-overview':''} aria-pressed="false" aria-label="${escapeHtml(place.name)}${badges.length?` · itinerary ${badges.length===1?'stop':'stops'} ${badges.join(', ')}`:''}" style="left:${place.x/width*100}%;top:${place.y/height*100}%">
        <span class="gd-pin-icon">${badges.length?`<b aria-hidden="true">${badges.length===1?badges[0]:badges.length+' stops'}</b>`:place.period?`<span aria-hidden="true">${place.name.slice(-2)}</span>`:icon(place.icon,18)}</span>
        ${!place.period && (place.detail??0)===0?`<span class="gd-pin-label" aria-hidden="true">${escapeHtml(place.name)}</span>`:''}</button>`;}).join('')}<span class="gd-you" role="img" aria-label="Your position" hidden><span>You</span></span>`;
    updateInformation();
    fitWorld();
    updateDiscoveryMarkers();
  }
  function updateInformation() {
    const place=findPlace(display.selected);
    for (const pin of world.querySelectorAll('[data-discovery-place]')) {
      pin.setAttribute('aria-pressed',String(pin.dataset.discoveryPlace===display.selected));
    }
    if (!place) {
      const legend=display.layer==='gallery' && display.detail===2?
        `<ul class="gd-periods" aria-label="Gallery period colours">${periods.map(([name,dates],i)=>`<li><i class="gd-era-${i}"></i>${name} · ${dates}</li>`).join('')}</ul>`:'';
      info.innerHTML=`<div><strong>${currentLayer().title}</strong><p>Choose any place to explore. Numbered badges mark your itinerary stops.</p></div><button type="button" class="gd-open-area" data-discovery-action="explore">Explore freely</button>${legend}`;
      return;
    }
    const link=place.drill?`<button type="button" class="gd-open-area" data-discovery-layer="${place.drill}">Open ${layers[place.drill].title} map</button>`:'';
    const filter={dining:'cafe',shops:'shop'}[place.id];
    const directory=filter?`<details class="gd-directory"><summary>${filter==='cafe'?'Restaurants and cafés':'Retail shops'}</summary><div>${currentLayer().places.filter(entry=>entry.id.startsWith(filter)).map(entry=>`<button type="button" data-discovery-list="${entry.id}">${escapeHtml(entry.name)}</button>`).join('')}</div></details>`:'';
    const more=place.worldZoom?`<button type="button" class="gd-open-area" data-discovery-action="gallery-detail">Show 12 galleries</button>`:'';
    const badges=planNumbers(place.id);
    const stopNote=badges.length?`<small>Itinerary ${badges.length===1?'stop':'stops'} ${badges.join(', ')}.</small>`:'';
    const destination=linkedStops[place.id]??place.id;
    const directions=gemNodes[destination]&&(!state.stepFree||stop(destination)?.access!==false)?`<button type="button" class="gd-open-area" data-discovery-direction="${destination}">Navigate here</button>`:'';
    const checkpoint=snapshot.routing&&gemNodes[destination]&&destination!==snapshot.origin?`<button type="button" class="gd-open-area" data-discovery-checkpoint="${destination}">Set as my checkpoint</button>`:'';
    const prioritize=view===0&&stop(destination)?`<button type="button" class="gd-open-area" data-discovery-priority="${destination}">Add as must-see</button>`:'';
    const addId={boatsSection:'boatFirst'}[place.id]??destination;
    const add=canAddVisitStop()&&eligibleVisitStop(stop(addId))?`<button type="button" class="gd-open-area" data-discovery-add="${addId}">Add to itinerary</button>`:'';
    info.innerHTML=`<div class="gd-place-copy"><div class="gd-info-title"><h3>${escapeHtml(place.name)}</h3><button type="button" data-discovery-action="clear" aria-label="Close place information">${icon('close',16)}</button></div>
      <p>${escapeHtml(place.description)}</p><small>${currentLayer().source}</small>${stopNote}</div>${link}${directions}${checkpoint}${prioritize}${add}${more}${directory}`;
  }
  function fitWorld() {
    const {width,height}=currentLayer();
    const fit=Math.min((viewport.clientWidth-28)/width,(viewport.clientHeight-28)/height);
    world.style.width=`${width*Math.max(.14,fit)}px`;
    world.style.height=`${height*Math.max(.14,fit)}px`;
    updateTransform();
  }
  function maxOffset(size,available) {
    return Math.max(0,(size*display.zoom-available)/2+24);
  }
  function updateTransform() {
    const xMax=maxOffset(world.offsetWidth,viewport.clientWidth);
    const yMax=maxOffset(world.offsetHeight,viewport.clientHeight);
    display.x=display.zoom===1?0:Math.max(-xMax,Math.min(xMax,display.x));
    display.y=display.zoom===1?0:Math.max(-yMax,Math.min(yMax,display.y));
    world.style.transform=`translate(-50%, -50%) translate(${display.x}px, ${display.y}px) scale(${display.zoom})`;
    world.style.setProperty('--gd-inverse',1/display.zoom);
    zoomValue.textContent=`${Math.round(display.zoom*100)}%`;
    const level=resolutionLimits.filter(threshold=>display.zoom>=threshold).length;
    if (level!==display.detail) {
      display.detail=level;
      const place=findPlace(display.selected);
      if (place && ((place.detail??0)>level || (place.worldZoom && level!==0))) display.selected='';
      placeVisibility();
      updateInformation();
    }
  }
  function placeVisibility() {
    viewport.dataset.detail=display.detail;
    for (const element of world.querySelectorAll('[data-gd-show]')) {
      const hide=Number(element.dataset.gdShow)>display.detail || (element.hasAttribute('data-gd-only-overview') && display.detail!==0);
      if (element instanceof HTMLElement) element.hidden=hide;
      else element.toggleAttribute('data-gd-hidden',hide);
    }
  }
  function zoomTo(wanted,anchorX=0,anchorY=0) {
    const zoom=Math.max(1,Math.min(4,wanted));
    const ratio=zoom/display.zoom;
    display.x=anchorX-(anchorX-display.x)*ratio;
    display.y=anchorY-(anchorY-display.y)*ratio;
    display.zoom=zoom;
    updateTransform();
  }
  function openLayer(id) {
    if (!layers[id]) return;
    Object.assign(display,{layer:id,zoom:1,x:0,y:0,detail:0,selected:''});
    for (const button of overlay.querySelectorAll('.gd-tabs button')) button.setAttribute('aria-pressed',String(button.dataset.discoveryLayer===id));
    renderLayer();
    placeVisibility();
  }
  function animateOverlay(opening) {
    if (reducedMotion.matches) return Promise.resolve();
    const box=launcher.getBoundingClientRect();
    const x=box.x+box.width/2;
    const y=box.y+box.height/2;
    const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)));
    const points=[`circle(${box.width/2}px at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`];
    activeAnimation?.cancel();
    activeAnimation=overlay.animate((opening?points:points.reverse()).map(clipPath=>({clipPath})),{
      duration:opening?270:180,easing:'cubic-bezier(.22,.75,.3,1)'
    });
    return activeAnimation.finished.catch(()=>{});
  }
  function addDiscoveryPriority(id) {
    const draft=visitDraft();
    draft.answers.must=[...new Set([...selections(draft.answers.must),id])];
    draft.excluded=(draft.excluded??[]).filter(item=>item!==id);
    if (draft.plans&&!draft.editing&&state.account?.email) { generatePrevisit();render('#visit-itinerary'); }
    else if (state.account?.email) render();
    save();
    status.textContent=`${stop(id).name} added to your must-sees.`;
  }
  window.addEventListener('horus-discovery-position',event=>{
    const previous=snapshot.level;
    const planKey=snapshot.plan.join();
    snapshot=event.detail;
    if (overlay.open&&planKey!==snapshot.plan.join()) { renderLayer();placeVisibility(); }
    else if (overlay.open&&snapshot.moving&&previous!==snapshot.level&&display.layer===previous) openLayer(snapshot.level);
    else updateDiscoveryMarkers();
  });
  updateDiscoveryMarkers();
  function showDiscovery(layer=snapshot.routing?snapshot.level:'campus') {
    if (overlay.open) return;
    restoreFocus=document.activeElement;
    savedScroll=[window.scrollX,window.scrollY];
    overlay.showModal();
    openLayer(layer);
    overlay.querySelector('[data-discovery-action="close"]').focus({preventScroll:true});
    animateOverlay(true);
  }
  launcher.addEventListener('click',()=>showDiscovery());
  window.addEventListener('horus-open-campus',()=>showDiscovery('campus'));
  async function closeOverlay() {
    if (!overlay.open || display.closing) return;
    display.closing=true;
    await animateOverlay(false);
    overlay.close();
    display.closing=false;
    restoreFocus?.focus({preventScroll:true});
    if (savedScroll && (window.scrollX!==savedScroll[0] || window.scrollY!==savedScroll[1])) {
      window.scrollTo({left:savedScroll[0],top:savedScroll[1],behavior:'instant'});
    }
  }
  overlay.addEventListener('cancel',event=>{event.preventDefault();closeOverlay()});
  overlay.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    if (button.dataset.discoveryAdd) { closeOverlay().then(()=>storyAction('story-pick',button.dataset.discoveryAdd));return; }
    const {discoveryAction,discoveryLayer,discoveryPlace,discoveryList,discoveryDirection,discoveryPriority,discoveryCheckpoint}=button.dataset;
    if (discoveryDirection) {
      enterFreeExploration(discoveryDirection);
      savedScroll=null;
      restoreFocus=main.querySelector('#walk-title');
      openLayer(snapshot.level);
      overlay.querySelector('.gd-walk-controls button:not(:disabled)')?.focus({preventScroll:true});
      return;
    }
    if (discoveryCheckpoint) {
      state.position=discoveryCheckpoint;state.previousPosition='';
      navResetView();save();render();
      openLayer(snapshot.level);
      overlay.querySelector('.gd-location-label')?.focus({preventScroll:true});
      return;
    }
    if (discoveryPriority) { closeOverlay().then(()=>addDiscoveryPriority(discoveryPriority));return; }
    if (discoveryLayer) {
      openLayer(discoveryLayer);
      if (!button.isConnected) overlay.querySelector(`.gd-tabs [data-discovery-layer="${discoveryLayer}"]`).focus({preventScroll:true});
    }
    if (discoveryPlace) { display.selected=discoveryPlace; updateInformation(); }
    if (discoveryList) {
      const place=findPlace(discoveryList);
      const {width,height}=currentLayer();
      zoomTo(2.7);
      display.x=(.5-place.x/width)*world.offsetWidth*display.zoom;
      display.y=(.5-place.y/height)*world.offsetHeight*display.zoom;
      display.selected=discoveryList;
      updateTransform();
      updateInformation();
      world.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    }
    switch(discoveryAction) {
      case 'close': closeOverlay(); break;
      case 'explore': closeOverlay().then(()=>enterFreeExploration()); break;
      case 'play': walkAction('walk-play'); break;
      case 'checkpoint': walkAction('walk-advance'); break;
      case 'avoid': walkAction('walk-avoid'); break;
      case 'location': {
        openLayer(snapshot.level);
        const position=displayPosition();
        if (position) {
          const {width,height}=currentLayer();
          zoomTo(1.65);
          display.x=(.5-position[0]/width)*world.offsetWidth*display.zoom;
          display.y=(.5-position[1]/height)*world.offsetHeight*display.zoom;
          updateTransform();
        }
        break;
      }
      case 'zoom-in': zoomTo(display.zoom+.55); break;
      case 'zoom-out': zoomTo(display.zoom-.55); break;
      case 'fit': zoomTo(1); break;
      case 'gallery-detail': zoomTo(1.5); viewport.focus({preventScroll:true}); break;
      case 'clear': {
        const pin=world.querySelector('[aria-pressed="true"]');
        display.selected='';
        updateInformation();
        (pin??viewport).focus({preventScroll:true});
        break;
      }
    }
  });

  const pointers=new Map();
  let gesture=null;
  let dragged=false;
  viewport.addEventListener('pointerdown',event=>{
    if (event.target.closest('.gd-map-controls') || event.button!==0) return;
    const point={x:event.clientX,y:event.clientY};
    pointers.set(event.pointerId,{start:point,point});
    if (pointers.size===1) dragged=false;
    if (pointers.size===2) {
      const [a,b]=[...pointers.values()].map(record=>record.point);
      gesture={distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),zoom:display.zoom};
      dragged=true;
    }
  });
  viewport.addEventListener('pointermove',event=>{
    const record=pointers.get(event.pointerId);
    if (!record) return;
    const previous=record.point;
    record.point={x:event.clientX,y:event.clientY};
    if (pointers.size===2 && gesture) {
      const [a,b]=[...pointers.values()].map(item=>item.point);
      const rect=viewport.getBoundingClientRect();
      zoomTo(gesture.zoom*Math.hypot(a.x-b.x,a.y-b.y)/gesture.distance,(a.x+b.x)/2-rect.left-rect.width/2,(a.y+b.y)/2-rect.top-rect.height/2);
    } else if (display.zoom>1 && (dragged || Math.hypot(record.start.x-record.point.x,record.start.y-record.point.y)>5)) {
      if (!dragged) viewport.setPointerCapture(event.pointerId);
      dragged=true;
      display.x+=record.point.x-previous.x;
      display.y+=record.point.y-previous.y;
      updateTransform();
    }
  });
  function releasePointer(event) {
    pointers.delete(event.pointerId);
    if (pointers.size<2) gesture=null;
  }
  for (const type of ['pointerup','pointercancel','pointerleave']) viewport.addEventListener(type,releasePointer);
  viewport.addEventListener('click',event=>{
    if (dragged) { event.stopPropagation(); dragged=false; }
  },true);
  viewport.addEventListener('wheel',event=>{
    event.preventDefault();
    const rect=viewport.getBoundingClientRect();
    zoomTo(display.zoom*Math.exp(-event.deltaY*.0015),event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2);
  },{passive:false});
  viewport.addEventListener('keydown',event=>{
    if (event.target!==viewport) return;
    const translations={ArrowLeft:[42,0],ArrowRight:[-42,0],ArrowUp:[0,42],ArrowDown:[0,-42]};
    if (translations[event.key]) {
      event.preventDefault();
      display.x+=translations[event.key][0];
      display.y+=translations[event.key][1];
      updateTransform();
    } else if (['+','=','-'].includes(event.key)) {
      event.preventDefault();
      zoomTo(display.zoom+(event.key==='-'?-.55:.55));
    }
  });
  new ResizeObserver(()=>{ if (overlay.open) fitWorld(); }).observe(viewport);

  let placementFrame=0;
  function placeLauncher() {
    placementFrame=0;
    if (overlay.open) return;
    const falcon=document.querySelector('#falcon-toggle');
    const guidePanel=document.querySelector('#falcon-panel:not([hidden])');
    const dock=[falcon,guidePanel].filter(Boolean).map(element=>element.getBoundingClientRect());
    const right=Math.max(12,falcon?innerWidth-falcon.getBoundingClientRect().right:12);
    const start=dock.length?innerHeight-Math.min(...dock.map(rect=>rect.top))+9:12;
    const controls=[...document.querySelectorAll('main a, main button:not(:disabled), main input, main select, main textarea, main summary, footer button')].map(element=>element.getBoundingClientRect()).filter(rect=>rect.width && rect.height && rect.right>innerWidth-195 && rect.bottom>innerHeight*.4 && rect.top<innerHeight);
    const intersects=(candidate,rect)=>candidate.left<rect.right+3 && candidate.right>rect.left-3 && candidate.top<rect.bottom+3 && candidate.bottom>rect.top-3;
    const candidates=[];
    const normal=innerWidth>600?86:74;
    for (const size of [normal,54]) {
      for (let bottom=start;bottom<=Math.max(start,innerHeight*.48);bottom+=12) {
        const box={left:innerWidth-right-size,right:innerWidth-right,top:innerHeight-bottom-size,bottom:innerHeight-bottom};
        if (box.top<10) continue;
        const collisions=[...dock,...controls].filter(rect=>intersects(box,rect)).length;
        candidates.push({size,right,bottom,collisions});
      }
    }
    if (guidePanel && start>innerHeight*.36) {
      const panelRect=guidePanel.getBoundingClientRect();
      const size=54;
      const edge=panelRect.left-8;
      if (edge>=size+9) {
        const box={left:edge-size,right:edge,top:innerHeight-76-size,bottom:innerHeight-76};
        candidates.push({size,right:innerWidth-edge,bottom:76,collisions:controls.filter(rect=>intersects(box,rect)).length});
      }
    }
    const best=candidates.sort((a,b)=>a.collisions-b.collisions || (a.bottom-start+(normal-a.size)*.7)-(b.bottom-start+(normal-b.size)*.7))[0];
    if (!best) return;
    launcher.style.setProperty('--gd-launch-size',`${best.size}px`);
    launcher.style.right=`${best.right}px`;
    launcher.style.bottom=`${best.bottom}px`;
  }
  function queuePlacement() { if (!placementFrame) placementFrame=requestAnimationFrame(placeLauncher); }
  addEventListener('scroll',queuePlacement,{passive:true});
  addEventListener('resize',queuePlacement,{passive:true});
  new MutationObserver(queuePlacement).observe(document.querySelector('#main'),{childList:true});
  new ResizeObserver(queuePlacement).observe(document.querySelector('#falcon-panel'));
  overlay.addEventListener('close',queuePlacement);
  queuePlacement();
})();
