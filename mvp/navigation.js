'use strict';

// Gate and exit anchors are illustrative references to the supplied access/exit
// sheets. Route connectors, interior positions, times and accessible edges are
// prototype data, not field-verified venue geometry.
const gemNodes = {
  gate2:{name:'Gate 2 · visitor pickup and drop-off', layer:'campus', x:622,y:320},
  bus:{name:'Bus pickup · marker 10 (not a gate)',layer:'campus',x:380,y:149},
  terrace:{name:'Campus approach',layer:'campus',x:544,y:303},
  courtyard:{name:'Entrance Courtyard',layer:'campus',x:551,y:442},
  ticket:{name:'Ticketing Building',layer:'campus',x:611,y:420},
  exitA:{name:'External exit A',layer:'campus',x:139,y:174},
  exitB:{name:'External exit B',layer:'campus',x:566,y:260},
  exitC:{name:'External exit C',layer:'campus',x:725,y:415},
  exitD:{name:'External exit D',layer:'campus',x:832,y:520},
  exitE:{name:'External exit E',layer:'campus',x:872,y:575},
  exitF:{name:'External exit F',layer:'campus',x:290,y:849},
  westWalk:{name:'West campus walk',layer:'campus',x:292,y:482},
  eastWalk:{name:'East campus walk',layer:'campus',x:660,y:490},
  southWalk:{name:'South campus walk',layer:'campus',x:417,y:663},
  internal:{name:'Entrance checkpoint',layer:'hall',x:568,y:414,campus:[507,471]},
  westDoor:{name:'West indoor checkpoint',layer:'hall',x:134,y:453,campus:[348,452]},
  eastDoor:{name:'East indoor checkpoint',layer:'hall',x:891,y:258,campus:[582,470]},
  atrium:{name:'Grand Hall',layer:'hall',x:608,y:319,campus:[460,410]},
  hall:{name:'Architecture Viewpoint',layer:'hall',x:862,y:172,campus:[383,367]},
  plaza:{name:'Obelisk Plaza',layer:'campus',x:530,y:405},
  concourse:{name:'Main concourse',layer:'hall',x:600,y:252},
  side:{name:'Quiet concourse',layer:'hall',x:663,y:329},
  connector:{name:'Gallery junction',layer:'hall',x:604,y:135},
  stair:{name:'Grand Staircase',layer:'hall',x:470,y:288},
  liftBase:{name:'Gallery lift A · hall level',layer:'hall',x:421,y:156},
  liftTop:{name:'Gallery lift A · upper level',layer:'gallery',x:782,y:590},
  altLiftBase:{name:'Lift B (alternate lift · simulated)',layer:'hall',x:705,y:302},
  liftFirst:{name:'Lift A · Floor 1',layer:'first',x:100,y:224},
  liftSecond:{name:'Lift A · Floor 2',layer:'second',x:100,y:224},
  firstGallery:{name:'Temporary Exhibition',layer:'first',x:385,y:142},
  firstRest:{name:'Rest area · Floor 1 (sample)',layer:'first',x:270,y:248},
  children:{name:'Children’s Museum',layer:'second',x:384,y:138},
  secondRest:{name:'Family rest area · Floor 2 (sample)',layer:'second',x:270,y:248},
  rampSecond:{name:'Ramp landing · Floor 2 (sample)',layer:'second',x:500,y:232},
  rampUpper:{name:'Ramp landing · Floor 3 (sample)',layer:'gallery',x:842,y:540},
  altLiftTop:{name:'Lift B · upper level (simulated)',layer:'gallery',x:613,y:477},
  stairTop:{name:'Grand Staircase landing',layer:'gallery',x:688,y:572},
  westGallery:{name:'West gallery passage',layer:'gallery',x:656,y:517},
  eastGallery:{name:'East gallery passage',layer:'gallery',x:749,y:414},
  upperLink:{name:'Upper cross-passage',layer:'gallery',x:680,y:389},
  daily:{name:'Daily Life Trail',layer:'gallery',x:691,y:506},
  craft:{name:'Craft & Materials Trail',layer:'gallery',x:555,y:528},
  royal:{name:'Royal Life Trail',layer:'gallery',x:574,y:403},
  stories:{name:'Beliefs & Stories Trail',layer:'gallery',x:863,y:165},
  g01:{name:'Gallery 01',layer:'gallery',x:684,y:494},
  g02:{name:'Gallery 02',layer:'gallery',x:690,y:336},
  g03:{name:'Gallery 03',layer:'gallery',x:862,y:148},
  g04:{name:'Gallery 04',layer:'gallery',x:622,y:225},
  g05:{name:'Gallery 05',layer:'gallery',x:563,y:410},
  g06:{name:'Gallery 06',layer:'gallery',x:541,y:517},
  g07:{name:'Gallery 07',layer:'gallery',x:370,y:568},
  g08:{name:'Gallery 08',layer:'gallery',x:504,y:393},
  g09:{name:'Gallery 09',layer:'gallery',x:533,y:288},
  g10:{name:'Gallery 10',layer:'gallery',x:358,y:303},
  g11:{name:'Gallery 11',layer:'gallery',x:308,y:465},
  g12:{name:'Gallery 12',layer:'gallery',x:215,y:608},
  galleryEntry:{name:'Main Galleries entrance',layer:'gallery',x:753,y:515},
  galleryExit:{name:'Main Galleries exit',layer:'gallery',x:705,y:539},
  tutLink:{name:'Tutankhamun approach · modeled junction',layer:'gallery',x:833,y:604},
  tutEntrance:{name:'Tutankhamun Galleries entrance',layer:'tut',x:367,y:293},
  tutLifestyle:{name:'Lifestyle',layer:'tut',x:343,y:315},
  tutDiscovery:{name:'Discovery',layer:'tut',x:607,y:215},
  tutReception:{name:'Reception',layer:'tut',x:797,y:111},
  tutIdentity:{name:'Identity',layer:'tut',x:823,y:258},
  tutFuneral:{name:'Funeral',layer:'tut',x:531,y:405},
  tutExit:{name:'Tutankhamun Galleries exit',layer:'tut',x:855,y:52},
  boatApproach:{name:'Khufu’s Boats Museum approach',layer:'campus',x:257,y:416},
  boatEntrance:{name:'Khufu’s Boats Museum entrance',layer:'boats',x:502,y:288,campus:[257,416]},
  boatDiscovery2:{name:'Second Boat Discovery',layer:'boats',x:239,y:86},
  boatTransport:{name:'Boats Discovery & Transportation',layer:'boats',x:303,y:86},
  boatPyramids:{name:'Giza Pyramids',layer:'boats',x:367,y:85},
  boatNile:{name:'Gift of the Nile',layer:'boats',x:468,y:126},
  boatFirst:{name:'First Khufu Boat',layer:'boats',x:317,y:155},
  boatSecond:{name:'Second Khufu Boat',layer:'boats',x:306,y:260},
  boatPits:{name:'Boat Pits',layer:'boats',x:278,y:342},
  boatExit:{name:'Khufu’s Boats Museum exit',layer:'boats',x:102,y:337,campus:[239,427]},
  ramses:{name:'Colossal Statue of Ramesses II',layer:'hall',x:622,y:279},
  merenptah:{name:'Victory Column of Merenptah',layer:'hall',x:643,y:155},
  ptolemaic:{name:'Ptolemaic King and Queen Statues',layer:'hall',x:641,y:119},
  senwosret:{name:'Senwosret I Statues',layer:'hall',x:488,y:311},
  sanElHagar:{name:'Ramesses II Statue · San El-Hagar',layer:'hall',x:866,y:220},
};
const gemEdges = [
  ['gate2','terrace',2],['gate2','eastWalk',3],['bus','terrace',3],['terrace','courtyard',2,'campus'],
  ['terrace','exitB',2],['courtyard','ticket',1],['courtyard','plaza',1],['plaza','eastWalk',2],
  ['courtyard','internal',1],['ticket','eastWalk',1],['eastWalk','eastDoor',1],
  ['eastWalk','exitC',2],['eastWalk','exitD',3],['eastWalk','exitE',4],
  ['westWalk','westDoor',1],['westWalk','exitA',4],['westWalk','southWalk',3],
  ['southWalk','exitF',3],['southWalk','eastWalk',5],
  ['internal','atrium',1],['eastDoor','atrium',2],['eastDoor','concourse',2],
  ['westDoor','hall',1],['hall','side',1],['hall','connector',2],
  ['atrium','concourse',1,'concourse'],['atrium','side',2],['side','connector',2],
  ['concourse','connector',1,'concourse'],['connector','liftBase',1],
  ['connector','stair',1,'',true],['hall','stair',2,'',true],['stair','stairTop',2,'',true],
  ['liftBase','liftTop',2,'lift'],
  ['liftBase','liftFirst',1,'lift'],['liftFirst','liftSecond',1,'lift'],['liftSecond','liftTop',1,'lift'],
  ['liftFirst','firstRest',1],['firstRest','firstGallery',2],
  ['liftSecond','secondRest',1],['secondRest','children',2],['secondRest','rampSecond',2],
  ['rampSecond','rampUpper',4,'ramp'],['rampUpper','eastGallery',2],['side','altLiftBase',1],['altLiftBase','altLiftTop',3,'liftAlt'],
  ['altLiftTop','westGallery',1,'galleries'],['altLiftTop','upperLink',1,'galleries'],['altLiftTop','tutLink',2],
  ['stairTop','westGallery',1,'',true],
  ['liftTop','westGallery',1,'galleries'],['liftTop','eastGallery',2],
  ['westGallery','daily',1],['westGallery','craft',1,'galleries'],['eastGallery','upperLink',2],
  ['upperLink','craft',1],['upperLink','daily',2],['upperLink','royal',1],['eastGallery','stories',1],
  ['royal','stories',1],
  ['atrium','ramses',1],
  ['concourse','ramses',1],
  ['connector','merenptah',1],
  ['merenptah','ptolemaic',1],
  ['side','senwosret',2],
  ['hall','sanElHagar',1],
  ['liftTop','galleryEntry',1],
  ['galleryEntry','daily',1],
  ['galleryEntry','eastGallery',1],
  ['westGallery','galleryExit',1],
  ['daily','g01',1],
  ['eastGallery','g02',1],
  ['stories','g03',1],
  ['g02','g03',2],
  ['upperLink','g04',2],
  ['royal','g05',1],
  ['craft','g06',1],
  ['g06','g07',2],
  ['g07','g08',1],
  ['g05','g08',2],
  ['g08','g09',1],
  ['g04','g09',2],
  ['g09','g10',2],
  ['g10','g11',1],
  ['g11','g12',2],
  ['g07','g12',2],
  ['liftTop','tutLink',2],
  ['tutLink','tutEntrance',1],
  ['tutEntrance','tutLifestyle',1],
  ['tutLifestyle','tutDiscovery',2],
  ['tutDiscovery','tutReception',2],
  ['tutReception','tutExit',1],
  ['tutReception','tutIdentity',1],
  ['tutIdentity','tutFuneral',2],
  ['tutFuneral','tutLifestyle',2],
  ['westWalk','boatApproach',2],
  ['courtyard','boatApproach',3],
  ['boatApproach','boatEntrance',1],
  ['boatEntrance','boatNile',1],
  ['boatNile','boatPyramids',1],
  ['boatPyramids','boatTransport',1],
  ['boatTransport','boatDiscovery2',1],
  ['boatNile','boatFirst',1],
  ['boatFirst','boatSecond',2],
  ['boatSecond','boatPits',1],
  ['boatPits','boatExit',1],
  ['boatExit','boatApproach',1],
];

const gemLayers = {
  campus:{label:'Campus', width:879, height:906},
  hall:{label:'Ground Floor', width:1000, height:580},
  first:{label:'Floor 1', width:600, height:340},
  second:{label:'Floor 2', width:600, height:340},
  gallery:{label:'Main Galleries', width:970, height:700},
  tut:{label:'Tutankhamun', width:970, height:650},
  boats:{label:'Khufu’s Boats', width:600, height:420}
};
const gemArrivals = ['gate2','bus'];
const gemDoors = ['internal','westDoor','eastDoor'];
const gemExits = ['exitA','exitB','exitC','exitD','exitE','exitF'];
const crowdZones = {campus:'Campus entrance approach', concourse:'Main concourse', galleries:'West gallery passage'};
const emptyRoute = {ids:[], legs:[], minutes:Infinity, cost:Infinity};

function findGemRoute(origin, destination, {stepFree=false, zones={}, avoid=false, campusOnly=false, closedLifts=[]}={}) {
  if (!gemNodes[origin] || !gemNodes[destination]) return emptyRoute;
  const distance = {[origin]:0};
  const previous = {};
  const pending = new Set(Object.keys(gemNodes));
  while (pending.size) {
    const current = [...pending].sort((a,b)=>(distance[a]??Infinity)-(distance[b]??Infinity))[0];
    if (distance[current] === undefined || current === destination) break;
    pending.delete(current);
    for (const [a,b,minutes,zone,stairs] of gemEdges) {
      if (stepFree && stairs) continue;
      if (zone && closedLifts.includes(zone)) continue;
      const neighbor = a === current ? b : b === current ? a : null;
      if (!pending.has(neighbor) || (campusOnly && gemNodes[neighbor].layer!=='campus')) continue;
      const level = zones[zone];
      const delay = level === 'busy' ? 8 : level === 'moderate' ? 3 : 0;
      const cost = distance[current] + minutes + (avoid ? delay : 0);
      if (cost >= (distance[neighbor] ?? Infinity)) continue;
      distance[neighbor] = cost;
      previous[neighbor] = {from:current,to:neighbor,minutes,zone,stairs:Boolean(stairs)};
    }
  }
  if (distance[destination] === undefined) return emptyRoute;
  const legs = [];
  for (let current=destination; current!==origin; current=previous[current].from) legs.unshift(previous[current]);
  return {ids:[origin,...legs.map(leg=>leg.to)],legs,minutes:legs.reduce((total,leg)=>total+leg.minutes,0),cost:distance[destination]};
}
function combineGemRoutes(first, second) {
  if (!first.ids.length || !second.ids.length) return emptyRoute;
  return {ids:[...first.ids,...second.ids.slice(1)], legs:[...first.legs,...second.legs], minutes:first.minutes+second.minutes,cost:first.cost+second.cost};
}
function gemWalk(origin, destination, options) {
  if (gemArrivals.includes(origin) && !['campus','boats'].includes(gemNodes[destination]?.layer)) {
    return combineGemRoutes(findGemRoute(origin,'internal',options),findGemRoute('internal',destination,options));
  }
  return findGemRoute(origin,destination,options);
}
function gemExitWalk(origin, options) {
  if (!gemNodes[origin]) return emptyRoute;
  const accessible = {...options, avoid:false, zones:{}};
  const indoor = gemNodes[origin].layer !== 'campus';
  const candidates=gemNodes[origin].layer==='boats'?['boatEntrance','boatExit']:gemDoors;
  const door = indoor ? candidates.map(id=>findGemRoute(origin,id,accessible)).sort((a,b)=>a.cost-b.cost)[0]?.ids.at(-1) : null;
  const first = door ? findGemRoute(origin,door,options) : findGemRoute(origin,origin,options);
  const outsideOnly = gemExits.map(id=>findGemRoute(door??origin,id,{...options,campusOnly:true})).sort((a,b)=>a.cost-b.cost)[0];
  return combineGemRoutes(first,outsideOnly);
}
function gemTurn(previous,leg) {
  const prior=gemNodes[previous], from=gemNodes[leg.from], to=gemNodes[leg.to];
  if (!prior || prior.layer!==from.layer || from.layer!==to.layer) return '';
  const angle=(Math.atan2(to.y-from.y,to.x-from.x)-Math.atan2(from.y-prior.y,from.x-prior.x))*180/Math.PI;
  const turn=(angle+540)%360-180;
  return Math.abs(turn)>158 ? 'reverse' : turn>36 ? 'right' : turn< -36 ? 'left' : '';
}
function gemInstruction(leg,turn='') {
  const from=gemNodes[leg.from], to=gemNodes[leg.to];
  if (leg.zone==='ramp') return 'Take the sample ramp to '+gemLayers[to.layer].label;
  if (leg.zone==='lift'&&[from.layer,to.layer].some(layer=>layer==='first'||layer==='second')) return 'Take Lift A to '+gemLayers[to.layer].label;
  if (leg.zone==='liftAlt') return to.layer==='gallery' ? 'Take Lift B (alternate lift) to the upper gallery level' : 'Take Lift B (alternate lift) to the hall level';
  if (leg.zone==='lift' && to.layer==='gallery') return 'Take Gallery lift A to the upper level';
  if (leg.zone==='lift' && from.layer==='gallery') return 'Take Gallery lift A to the hall level';
  if (to.layer==='gallery' && from.layer==='hall') return leg.stairs ? 'Take the stairs to the gallery level' : 'Take the lift to the gallery level';
  if (to.layer==='hall' && from.layer==='gallery') return leg.stairs ? 'Take the stairs to the hall level' : 'Take the lift to the hall level';
  if (from.layer==='campus' && to.layer!=='campus') return `Enter at the ${to.name.toLowerCase()}`;
  if (from.layer!=='campus' && to.layer==='campus') return `Continue outside to ${to.name}`;
  if (from.layer!==to.layer) return `Continue to ${gemLayers[to.layer].label} via ${to.name}`;
  const action=turn==='reverse'?'Turn around and head':turn?`Turn ${turn} and head`:'Continue';
  return `${action} to ${to.name}`;
}

if (typeof module !== 'undefined') module.exports={gemWalk,findGemRoute,gemExitWalk,gemNodes,gemEdges,crowdZones};
