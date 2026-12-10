'use strict';

const atlasAreaList=Object.values(gemAtlas).flatMap(plan=>plan.areas.map(([id])=>id));
const atlasDoors=['galleryEntry','galleryExit','tutEntrance','tutExit','boatEntrance','boatExit','ramses','merenptah','ptolemaic','senwosret','sanElHagar'];
const atlasRoutable=[...new Set([...atlasAreaList.filter(id=>id in gemNodes),...atlasDoors])];
const atlasStoredPlaces=[...Object.keys(atlasPlaces)];
const atlasSearchList=[...new Set([...Object.keys(gemNodes),...atlasAreaList,...atlasStoredPlaces])];
const atlasTransfer={building:'internal',boatsSection:'boatEntrance'};
const paletteLabels={era0:'Early Egypt',era1:'Middle Kingdom',era2:'New Kingdom',era3:'Later periods'};
const zoomMax=4;
const shortMapName={
  boatDiscovery2:'2nd boat discovery',boatTransport:'Transport',boatPyramids:'Pyramids',
  boatNile:'Nile',boatFirst:'First boat',boatSecond:'Second boat',boatPits:'Boat pits',
  dining:'Dining',shops:'Shops',foyer:'Services'
};

function placeDetails(id) {
  const node=gemNodes[id] ?? mapReferences[id] ?? atlasPlaces[id] ?? atlasArea(id);
  if (!node) return null;
  const area=atlasArea(id);
  return {...node,detail:node.detail||area?.detail,drill:area?.drill||''};
}
function mapText(text,x,y,options='') {
  return `<text x="${x}" y="${y}" class="${options}" text-anchor="middle">${html(text)}</text>`;
}
function atlasDrawing(layer,compact=false) {
  const plan=gemAtlas[layer];
  const {width,height}=gemLayers[layer];
  return `<svg class="floor-art atlas-sheet" viewBox="0 0 ${width} ${height}" aria-label="${gemLayers[layer].label} schematic map">
    ${plan.roads?.map(d=>`<path class="atlas-road-border" d="${d}"/><path class="atlas-road" d="${d}"/>`).join('')??''}
    <path class="atlas-boundary" d="${plan.boundary}"/>
    ${plan.areas.map(([id,name,style,polygon,drill,x,y])=>{
      const code=layer==='gallery'?name.split(' ').at(-1):'';
      const label=code||shortMapName[id]||name;
      const target=drill?'map-zone drill-zone':'map-zone';
      const showAtZoom=['service','dining','retail','era0','era1','era2','era3'].includes(style) && !code;
      return `<g class="atlas-area ${style}">
        <polygon class="${target}" points="${polygon}" data-act="walk-pin" data-value="${id}"/>
        ${compact&&(showAtZoom||code)?'':mapText(label,x,code?y-18:y,showAtZoom?'atlas-area-label atlas-zoom-label':'atlas-area-label')}
      </g>`;
    }).join('')}
    ${layer==='campus'?mapText('Campus access road',686,750,'atlas-road-label'):''}
  </svg>`;
}
function atlasPlaceCategory(place) {
  const text=`${place?.name??''} ${place?.detail??''}`.toLowerCase();
  if (/\b(cafe|cafés|restaurant|dining|shop|shops|retail|store|stores)\b/.test(text)) return 'food';
  if (/\b(garden|plaza|obelisk)\b/.test(text)) return 'outdoors';
  if (/\b(restroom|toilet|lift|clinic|prayer|information|info|entrance|ticket|access|service|kiosk|parking)\b/.test(text)) return 'services';
  return 'collections';
}
function atlasResultList(value,category='') {
  const query=value.trim().toLowerCase();
  if (!query && !category) return '';
  const matching=atlasSearchList.filter(id=>{
    const place=placeDetails(id);
    return place && (!category||atlasPlaceCategory(place)===category) &&
      (!query||`${place.name} ${place.detail??''}`.toLowerCase().includes(query));
  }).slice(0,10);
  if (!matching.length) return '<p class="subtle atlas-no-match">No mapped places match. Try another category or search term.</p>';
  return `<p class="atlas-list-heading">${category?'Places in this category':'Search results'} · ${matching.length}${matching.length===10?'+':''}</p>${matching.map(id=>{
    const place=placeDetails(id);
    return `<button type="button" class="atlas-result" data-act="walk-search-pick" data-value="${id}" aria-label="Show ${html(place.name)} on the ${gemLayers[place.layer].label} map"><strong>${html(place.name)}</strong><small>${gemLayers[place.layer].label} · ${({food:'Food & shops',outdoors:'Open air',services:'Services',collections:'Collections'})[atlasPlaceCategory(place)]}</small></button>`;
  }).join('')}`;
}
function atlasSearch() {
  return `<div class="atlas-search"><label class="sr" for="atlas-search">Find a place on the map</label>
    <input type="search" id="atlas-search" autocomplete="off" placeholder="Find a gallery, lift, or service" aria-describedby="atlas-search-help">
    <span class="sr" id="atlas-search-help">Search by name or choose a category. Results can be opened on the map.</span>
    <details class="atlas-categories"><summary>Browse by category</summary><fieldset><legend class="sr">Browse places by category</legend><div class="row">
      ${[['all','All places'],['collections','Collections'],['food','Food & shops'],['services','Services'],['outdoors','Open air']].map(([id,label])=>chip(label,'walk-category',id,false,'chip')).join('')}
    </div></fieldset></details>
    <div id="atlas-results" class="atlas-results" aria-live="polite"></div></div>`;
}
function atlasSheet(place,id) {
  if (!place) return '';
  const canDirect=Boolean(gemNodes[id]||atlasTransfer[id]) && !(state.stepFree && stop(id)?.access===false);
  const target=atlasTransfer[id]||id;
  const moreActions=`${place.drill&&canDirect?chip('Directions','walk-direct',target):''}
    ${canAddVisitStop()&&eligibleVisitStop(stop(id))?chip('Add to itinerary','story-pick',id):''}
    ${id==='demoKiosk'?chip('Directions to Main Entrance','walk-direct','internal'):''}
    ${!place.drill&&place.layer==='campus'&&id==='ticketArea'?chip('Show entrance','walk-search-pick','ticket'):''}`;
  return `<section class="atlas-place" id="marker-info" tabindex="-1">
    <div class="atlas-place-head"><div><h3>${html(place.name)}</h3><p class="subtle">${gemLayers[place.layer].label}${place.detail?` · ${html(place.detail)}`:''}</p></div>${chip('Close','walk-close-place')}</div>
    <div class="row atlas-place-primary">${place.drill?primary(`Open ${gemLayers[place.drill].label} map`,'walk-drill',place.drill):canDirect?primary('Directions','walk-direct',target):''}</div>
    ${moreActions.trim()?`<details class="atlas-place-more"><summary>More actions</summary><div class="row">${moreActions}</div></details>`:''}
  </section>`;
}

function atlasContext(layer) {
  const sources=gemAtlas[layer].source;
  const detail=layer==='campus'?'Mapped complex and access markers':'Schematic section · not to scale';
  return `<p class="atlas-credit">${detail} · ${sources}</p>
    ${layer==='gallery'?`<div class="atlas-key" aria-label="Gallery periods">${Object.entries(paletteLabels).map(([id,name])=>`<span><i class="${id}"></i>${name}</span>`).join('')}</div>`:''}
    ${layer==='hall'?`<details class="atlas-named"><summary>Named places on floors 1 and 2</summary><p class="subtle">The supplied plan lists these destinations by floor.</p><dl>${Object.entries(namedFloors).map(([floor,items])=>`<dt>${floor}</dt><dd>${items.join(' · ')}</dd>`).join('')}</dl></details>`:''}`;
}

function applyAtlasZoom(map, requested, anchorX, anchorY) {
  const old=navUi.zoom;
  const zoom=Math.max(1,Math.min(zoomMax,requested));
  if (!navUi.follow && Number.isFinite(anchorX) && Number.isFinite(anchorY)) {
    const rect=map.getBoundingClientRect();
    const x=anchorX-rect.left-map.clientWidth/2;
    const y=anchorY-rect.top-map.clientHeight/2;
    navUi.x=x-(x-navUi.x)*zoom/old;
    navUi.y=y-(y-navUi.y)*zoom/old;
  }
  navUi.zoom=zoom;
  clampAtlasPan(map);
  refreshLocationMarker();
}
function clampAtlasPan(map) {
  const world=map.querySelector('.walk-world');
  const maxX=Math.max(0,(world.offsetWidth*navUi.zoom-map.clientWidth)/2);
  const maxY=Math.max(0,(world.offsetHeight*navUi.zoom-map.clientHeight)/2);
  navUi.x=Math.max(-maxX,Math.min(maxX,navUi.x));
  navUi.y=Math.max(-maxY,Math.min(maxY,navUi.y));
}

function updateAtlasDetail(map) {
  map.dataset.zoomed=String(navUi.zoom>1);
  map.dataset.detail=navUi.zoom>=1.85?'close':navUi.zoom>=1.34?'area':'overview';
  const meter=map.querySelector('.atlas-zoom');
  if (meter) meter.textContent=`${Math.round(navUi.zoom*100)}%`;
}
function selectAtlasPlace(id) {
  const selected=placeDetails(id);
  if (!selected) return;
  Object.assign(navUi,{layer:selected.layer,zoom:1.65,x:0,y:0,follow:false,inspected:id});
  redrawWalk('#marker-info');
  const map=main.querySelector('[data-walk-map]');
  const world=map?.querySelector('.walk-world');
  if (map && world) {
    const {width,height}=gemLayers[selected.layer];
    keepLocationCentered(map,world,selected.x/width,selected.y/height);
    refreshLocationMarker();
  }
}
