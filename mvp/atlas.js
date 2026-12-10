'use strict';

// Original schematic geometry. Each layer uses the coordinate space of its
// source plan after rotation/crop; the route graph uses the same coordinates.
const gemAtlas = {
  campus:{
    source:'GEM Digital Map p. 1 · CamScanner p. 9 access markers',
    boundary:'M 231,73 L 377,105 514,170 632,262 758,394 858,524 854,653 694,707 550,771 359,852 256,807 154,694 54,561 75,452 124,322 158,218 Z',
    roads:['M 187,39 L 265,83 404,124 550,197 692,315 874,513','M 156,155 L 111,306 60,460 37,513 62,632 177,767 293,857 377,889','M 867,511 Q 880,583 824,637 L 692,691 553,769 395,850 307,887'],
    areas:[
      ['building','Main Building','building','257,311 391,255 515,327 637,468 553,570 441,641 352,579 306,499','hall',472,466],
      ['boatsSection','Khufu’s Boats Museum','building','162,329 253,297 286,366 260,427 178,448 132,409','boats',210,373],
      ['terraceGarden','Terraced Gardens','garden','250,173 332,148 414,181 489,228 391,255 257,311 218,277','',306,233],
      ['sculptureGarden','Sculpture Garden','garden','252,442 303,495 333,559 241,606 122,596 90,533','',207,543],
      ['palmGarden','Palm Garden','garden','555,577 617,507 656,537 695,595 657,687 527,756 445,762 438,647','',556,654],
      ['ticketArea','Ticketing & Entrance','service','568,362 626,402 665,454 636,490 600,463 552,405','',613,400],
      ['parking','Parking','service','661,485 730,468 792,523 824,575 760,643 688,639 712,598','',757,563],
      ['eventArea','Events Area','plaza','485,644 559,601 616,551 642,586 583,649 531,693','',567,613]
    ]
  },
  first:{
    source:'GEM Digital Map p. 2 · schematic room placements',boundary:'M 55,55 H 550 V 282 H 55 Z',roads:['M 92 224 H 510'],
    areas:[['tempExhibit','Temporary Exhibition','building','250,76 530,76 530,199 250,199','',390,130],
      ['restFirst','Rest area (sample)','service','215,230 330,230 330,266 215,266','',270,249]]
  },
  second:{
    source:'GEM Digital Map p. 2 · schematic room placements',boundary:'M 55,55 H 550 V 282 H 55 Z',roads:['M 92 224 H 510'],
    areas:[['childrenRoom','Children’s Museum','building','250,76 530,76 530,199 250,199','',388,132],
      ['restSecond','Family rest area (sample)','service','215,230 330,230 330,266 215,266','',270,249]]
  },
  hall:{
    source:'GEM Digital Map p. 2',
    boundary:'M 20,55 L 978,55 938,153 950,204 902,245 870,325 620,401 576,441 526,420 20,563 Z',
    areas:[
      ['mainHall','Grand Hall','hall-zone','618,62 655,62 665,368 620,395 574,437 524,418 544,352 582,261','',602,301],
      ['stairsZone','Grand Stairs','stair-zone','215,155 572,126 577,193 526,320 453,358 425,310 471,224 191,241','',343,202],
      ['glassHall','Glass Hall','hall-zone','813,70 969,60 932,166 940,199 896,241 869,322 811,340','',868,135],
      ['dining','Dining & cafés','dining','665,71 810,69 821,199 752,256 670,242','',755,139],
      ['shops','Retail shops','retail','670,242 752,255 815,210 810,339 668,381','',718,320],
      ['foyer','Entrance services','service','433,363 528,346 507,419 408,448','',467,392]
    ]
  },
  gallery:{
    source:'GEM Digital Map p. 3',
    boundary:'M 200,321 L 464,207 480,235 537,205 545,160 914,26 858,219 808,238 765,395 817,384 779,509 659,542 647,582 278,676 291,622 144,663 170,569 277,540 291,515 212,531 241,441 306,418 309,397 172,437 Z',
    areas:[
      ['g03','Gallery 03','era0','752,86 914,26 880,142 873,179 721,225','',862,148],
      ['g02','Gallery 02','era0','676,280 806,239 771,353 762,387 640,430','',690,336],
      ['g01','Gallery 01','era0','659,435 813,385 776,509 646,548 623,536','',684,494],
      ['g04','Gallery 04','era1','586,144 750,85 707,214 555,268','',622,225],
      ['g05','Gallery 05','era1','554,284 674,238 639,360 626,414 521,432','',563,410],
      ['g06','Gallery 06','era1','523,446 643,410 608,538 612,551 479,587','',541,517],
      ['g09','Gallery 09','era2','544,165 587,147 556,274 509,347 496,299','',533,288],
      ['g08','Gallery 08','era2','384,386 483,347 516,362 476,492 341,532','',504,393],
      ['g07','Gallery 07','era2','310,530 483,481 455,595 285,649','',370,568],
      ['g10','Gallery 10','era3','202,322 382,254 360,351 333,399 172,435','',358,303],
      ['g11','Gallery 11','era3','243,443 333,405 360,387 331,500 212,530','',308,465],
      ['g12','Gallery 12','era3','170,571 300,533 280,617 144,663','',215,608]
    ]
  },
  tut:{
    source:'GEM Digital Map p. 4',
    boundary:'M 55 425 L 870 30 870 159 928 176 928 275 55 625 Z',
    areas:[
      ['tutLifestyle','Lifestyle','tut-life','55,429 476,225 476,326 55,512','',343,315],
      ['tutDiscovery','Discovery','tut-discovery','476,225 735,100 735,210 476,326','',607,215],
      ['tutReception','Reception','tut-reception','735,100 870,31 870,151 735,210','',797,111],
      ['tutIdentity','Identity','tut-identity','720,258 928,177 928,275 720,351','',823,258],
      ['tutFuneral','Funeral','tut-funeral','55,563 720,258 720,351 55,625','',531,405]
    ]
  },
  boats:{
    source:'CamScanner p. 3 · GEM Digital Map p. 1',
    boundary:'M 51,50 H 553 V 288 H 524 L 507,276 478,286 455,292 51,342 Z',
    areas:[
      ['boatDiscovery2','Second Boat Discovery','era3','129,69 250,68 249,130 128,132','',239,86],
      ['boatTransport','Boats Discovery & Transportation','garden','250,68 343,68 344,128 249,130','',303,86],
      ['boatPyramids','Giza Pyramids','era2','344,67 419,67 421,142 344,128','',367,85],
      ['boatNile','Gift of the Nile','era1','451,99 503,101 504,160 451,156','',468,126],
      ['boatFirst','First Khufu Boat','era2','190,133 407,134 418,146 417,169 404,180 190,180 177,169 177,146','',317,155],
      ['boatSecond','Second Khufu Boat','era3','174,269 204,256 262,238 329,232 381,233 401,245 376,258 313,277 249,287 193,287 175,280','',306,260],
      ['boatPits','Boat Pits','service','177,322 435,293 435,349 167,382','',278,342]
    ]
  }
};

const atlasPeriods = ['Early Egypt and Old Kingdom','Middle Kingdom and Second Intermediate Period','New Kingdom','Third Intermediate, Late and Graeco-Roman periods'];
// Positions of landmark icons follow the source drawing; these points identify places.
const atlasPlaces = {
  ramses:{name:'Colossal Statue of Ramesses II', layer:'hall',x:622,y:279},
  merenptah:{name:'Victory Column of Merenptah',layer:'hall',x:643,y:155},
  ptolemaic:{name:'Ptolemaic King and Queen Statues',layer:'hall',x:641,y:119},
  senwosret:{name:'Senwosret I Statues',layer:'hall',x:488,y:311},
  sanElHagar:{name:'Ramesses II Statue · San El-Hagar',layer:'hall',x:866,y:220},
  hallInfo:{name:'Information desk',layer:'hall',x:632,y:345},
  foyerInfo:{name:'Entrance information desk',layer:'hall',x:524,y:377},
  hallRestroom:{name:'Restrooms',layer:'hall',x:456,y:392},
  diningRestroom:{name:'Restrooms · dining',layer:'hall',x:712,y:96},
  hallClinic:{name:'Clinic',layer:'hall',x:601,y:63},
  hallPrayer:{name:'Prayer room',layer:'hall',x:569,y:91},
  hallLift:{name:'Lift near Grand Stairs',layer:'hall',x:428,y:126},
  demoKiosk:{name:'Museum kiosk (demo)',layer:'hall',x:501,y:398,detail:'Demonstration location near the entrance services area. Ask GEM staff about actual kiosk availability.'},
  tutExit:{name:'Tutankhamun Galleries exit',layer:'tut',x:855,y:52},
  boatExit:{name:'Khufu’s Boats Museum exit',layer:'boats',x:102,y:337}
};
const hallBusinesses = [
  ['cafe1','Zooba',676,100],['cafe2','Bittersweet',772,96],['cafe3','Ladurée',796,95],
  ['cafe4','30 North',692,190],['cafe5','Starbucks',752,165],['cafe6','Dolato',799,161],
  ['cafe7','Beano’s',808,201],['cafe8','Mandarin Koueider',793,226],
  ['shop1','Okhtein',686,341],['shop2','Dima',700,329],['shop3','Kahhal Looms',717,338],
  ['shop4','Atef Wassef',726,320],['shop5','Nakhla',684,315],['shop6','Azza Fahmy',703,305],
  ['shop7','Nuniz',760,263],['shop8','Premium Mart',765,247],['shop9','Nefertari',786,189]
];
for (const [id,name,x,y] of hallBusinesses) atlasPlaces[id]={name,layer:'hall',x,y,detail:id.startsWith('cafe')?'Café or restaurant · GEM Digital Map p. 2':'Shop · GEM Digital Map p. 2'};
const namedFloors = {
  'First floor':['Temporary Exhibition','Sakkara Cannon','Mixed Reality Hall'],
  'Second floor':['Children’s Museum']
};

function atlasArea(id) {
  for (const [layer,plan] of Object.entries(gemAtlas)) {
    const area=plan.areas.find(item=>item[0]===id);
    if (area) {
      const [,name,kind,,drill,x,y]=area;
      const era=kind.startsWith('era')&&layer==='gallery' ? atlasPeriods[Number(kind.at(-1))] : '';
      return {name,layer,x,y,drill,detail:era||plan.source};
    }
  }
  return null;
}
