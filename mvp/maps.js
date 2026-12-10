'use strict';

// Gate marker coordinates are from the supplied CamScanner access plan, p. 9.
// The campus diagram and route graph are illustrative, not survey geometry.
const siteMaps = {
  campus: {
    label:'Campus', page:1, width:2200, height:1238, image:'gem-blueprint-campus.webp',
    alt:'Supplied GEM Digital Map campus plan with five numbered landmarks.',
    points:[
      ['1','Hanging Obelisk',null,null,'Numbered landmark in the supplied campus plan.'],
      ['2','Events Area',null,null,'Numbered landmark in the supplied campus plan.'],
      ['3','Khufu’s Boats Museum',null,null,'Numbered landmark in the supplied campus plan.'],
      ['4','Pyramids Steps',null,null,'Numbered landmark in the supplied campus plan.'],
      ['5','Conservation Centre',null,null,'Numbered landmark in the supplied campus plan.']
    ]
  },
  gates: {
    label:'Gates & access', page:9, width:879, height:906, image:'gem-map-gates.webp',
    alt:'GEM current access plan with ten numbered markers; marker 10 is bus pickup, not a gate.',
    points:[
      ['1','Gate 1',450,175,'The source leaves its purpose blank.'],
      ['2','Gate 2 · visitor pickup and drop-off',622,320,'The source lists Uber and visitor pickup and drop-off.'],
      ['3','Gate 3',773,469,'EGOTH 1'],
      ['4','Gate 4',817,514,'EGOTH 1'],
      ['5','Gate 5',796,602,'EGOTH 2'],
      ['6','Gate 6',335,860,'EGOTH 2'],
      ['7','Gate 7',273,827,'Fine dining'],
      ['7′','Gate 7′ · Conservation Centre',null,null,'Listed in the source table without a plotted marker.'],
      ['8','Gate 8',30,535,'Gema access'],
      ['9','Gate 9',141,176,'Staff, VIP, loading, staff visitors and event setup.'],
      ['10','Bus pickup · not a gate',380,149,'The source labels marker 10 “Bus pickup (not a gate).”']
    ]
  },
  exits: {
    label:'Museum exits', page:7, width:897, height:906, image:'gem-map-exits.webp',
    alt:'Museum exits marked in yellow around the campus perimeter.',
    points:[
      ['A','Reference exit A',131,180,'Demo label only; the source shows an unlettered yellow exit marker.'],
      ['B','Reference exit B',558,266,'Demo label only; the source shows an unlettered yellow exit marker.'],
      ['C','Reference exit C',717,421,'Demo label only; the source shows an unlettered yellow exit marker.'],
      ['D','Reference exit D',824,526,'Demo label only; the source shows an unlettered yellow exit marker.'],
      ['E','Reference exit E',864,581,'Demo label only; the source shows an unlettered yellow exit marker.'],
      ['F','Reference exit F',282,855,'Demo label only; the source shows an unlettered yellow exit marker.']
    ]
  }
};
const blueprintGroups = {
  campus:{label:'Campus',sheets:['campus']},
  interior:{label:'Inside GEM',sheets:['main','galleries','tutankhamun','boats']},
  access:{label:'Gates & exits',sheets:['access','exits']}
};
const blueprintSheets = {
  campus:{
    label:'Campus complex',image:'gem-blueprint-campus.webp',width:2200,height:1238,
    alt:'Supplied GEM Digital Map campus plan. It labels the Hanging Obelisk, Events Area, Khufu’s Boats Museum, Pyramids Steps and Conservation Centre.',
    source:'GEM Digital Map, p. 1',
    note:'Numbers 1–5 follow the supplied plan legend. The Active Route Map is a separate illustrative prototype.'
  },
  main:{
    label:'Main Building',image:'gem-blueprint-main-building.webp',width:2200,height:1238,
    alt:'Supplied GEM Digital Map for the Main Building, with museum attractions, services, shops and dining.',
    source:'GEM Digital Map, p. 2',
    note:'The plan lists museum attractions by floor. Follow current museum signs for visitor directions.'
  },
  galleries:{
    label:'Main Galleries',image:'gem-blueprint-galleries.webp',width:2200,height:1238,
    alt:'Supplied GEM Digital Map for galleries 1–12, including period labels, entrance and exit.',
    source:'GEM Digital Map, p. 3',
    note:'Gallery groupings and eras follow the supplied plan; route geometry is not field-verified.'
  },
  tutankhamun:{
    label:'Tutankhamun Galleries',image:'gem-blueprint-tutankhamun.webp',width:2200,height:1238,
    alt:'Supplied GEM Digital Map for the Tutankhamun Galleries, including Lifestyle, Discovery, Reception, Identity and Funeral.',
    source:'GEM Digital Map, p. 4',
    note:'The five named sections follow the supplied plan.'
  },
  boats:{
    label:'Khufu’s Boats Museum',image:'gem-blueprint-boats.webp',width:1600,height:1131,
    alt:'Supplied Khufu’s Boats Museum plan with the First and Second Khufu Boats, Boat Pits, Gift of the Nile and other labeled sections.',
    source:'CamScanner reference, p. 3',
    note:'This scan is a visual reference, not a verified route graph.'
  },
  access:{
    label:'Current access gates',image:'gem-blueprint-access.webp',width:1600,height:1131,
    alt:'Supplied current-access sheet. It shows ten numbered markers and lists Gate 7′ without a plotted marker.',
    source:'CamScanner reference, p. 9',
    note:'The sheet lists markers 1–9 as gates/access points and labels marker 10 “Bus pickup (not a gate).” Gate 7′ is listed for the Conservation Centre but is not plotted.'
  },
  exits:{
    label:'Museum exits',image:'gem-blueprint-exits.webp',width:1600,height:1131,
    alt:'Supplied museum-exits sheet with six yellow exit markers.',
    source:'CamScanner reference, p. 7',
    note:'The yellow markers are not lettered in the source. Any A–F labels used elsewhere are demo labels only.'
  }
};
const campusAnchor = {
  atrium:'Grand Hall · Main Building',
  stair:'Grand Stairs · Main Building',
  daily:'Main Galleries · 3rd floor',
  craft:'Main Galleries · 3rd floor',
  royal:'Main Galleries · 3rd floor',
  plaza:'Campus landmark · illustrative',
  hall:'Main Building · illustrative viewpoint',
  stories:'Main Galleries · 3rd floor'
};
