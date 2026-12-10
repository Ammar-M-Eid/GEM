'use strict';

// The atlas supplies the traced outlines and coordinates. This index includes
// only places shown in GEM visitor maps, and never reads the routing graph.
const gemDiscovery = (() => {
  const dimensions={
    campus:[879,906,'GEM Complex'],hall:[1000,580,'Main Building'],
    gallery:[970,700,'Main Galleries'],tut:[970,650,'Tutankhamun'],
    boats:[600,420,'Khufu’s Boats']
  };
  const periods=[
    ['Prehistoric, Predynastic, Early Dynastic, Old Kingdom and First Intermediate Period','About 700,000–2034 BC'],
    ['Middle Kingdom and Second Intermediate Period','About 2034–1550 BC'],
    ['New Kingdom','About 1550–1069 BC'],
    ['Third Intermediate Period, Late Period and Graeco-Roman Period','About 1069 BC–394 AD']
  ];
  // The thematic bands follow the Society / Kingship / Beliefs guides on p. 3.
  const themes=['Society','Kingship','Beliefs','Beliefs','Kingship','Society','Society','Kingship','Beliefs','Beliefs','Kingship','Society'];
  const featureDetails={
    building:['museum','The visitor map shows the Grand Hall, Grand Stairs, Glass Hall, dining and retail in this building. The Main Galleries and Tutankhamun Galleries are listed on the third floor.'],
    boatsSection:['boat','A separate museum building on the GEM campus. Its exhibit plan labels the First Khufu Boat, Second Khufu Boat and Boat Pits.'],
    terraceGarden:['garden','The GEM Complex map labels this outdoor area as the Terraced Gardens.'],
    sculptureGarden:['garden','An outdoor garden on the GEM Complex map.'],
    palmGarden:['garden','An outdoor garden on the GEM Complex map.'],
    ticketArea:['entrance','The campus map labels this area for ticketing and entry.'],
    parking:['parking','A parking area marked on the GEM Complex map.'],
    eventArea:['landmark','An outdoor area labeled for events on the GEM Complex map.'],
    mainHall:['landmark','The Main Building map marks the Colossal Statue of Ramesses II, the Victory Column of Merenptah and the Ptolemaic King and Queen Statues in the Grand Hall.'],
    stairsZone:['stairs','The GEM map marks the Grand Stairs beside the Grand Hall and shows lifts nearby.'],
    glassHall:['landmark','The map marks the Ramesses II statue from San El-Hagar in the Glass Hall.'],
    dining:['dining','The Main Building map identifies eight restaurants and cafés. Zoom in to see their locations.'],
    shops:['shop','The Main Building map lists nine retail shops and also marks the GEM Gift Shop. Zoom in to see them.'],
    foyer:['info','The entrance area has a marked information desk, restroom and tour earphones desk.']
  };
  const landmarkDetails={
    ramses:['landmark','Museum attraction 1 on the Main Building map, in the Grand Hall.'],
    merenptah:['landmark','Museum attraction 2 on the Main Building map, in the Grand Hall.'],
    ptolemaic:['landmark','Museum attraction 3 on the Main Building map, in the Grand Hall.'],
    senwosret:['landmark','Museum attraction 4 on the Main Building map, beside the Grand Stairs.'],
    sanElHagar:['landmark','Museum attraction 5 on the Main Building map, in the Glass Hall.'],
    hallInfo:['info','An information desk marked in the Grand Hall.'],
    foyerInfo:['info','An information desk marked near the Main Entrance.'],
    hallRestroom:['restroom','A restroom marked near the Main Entrance.'],
    diningRestroom:['restroom','A restroom marked in the dining and retail area.'],
    hallClinic:['medical','The Main Building map marks a clinic here.'],
    hallPrayer:['facility','The Main Building map marks a prayer room here.'],
    hallLift:['lift','One of the lifts marked beside the Grand Stairs.'],
    tutExit:['entrance','The exit labeled on the Tutankhamun Galleries Plan.'],
    boatExit:['entrance','The exit labeled on the Khufu’s Boats Museum plan.']
  };
  const facilities=[
    ['mainEntrance','Main Entrance',574,444,'entrance','The entrance arrow on the Main Building map points toward the Grand Hall.'],
    ['secondLift','Lift beside the Grand Stairs',420,155,'lift','A second lift marker shown near the Grand Stairs.'],
    ['wheelchairStairs','Wheelchair access · Grand Stairs',234,155,'access','One of the wheelchair-access points marked on the Main Building map.'],
    ['wheelchairHall','Wheelchair access · Grand Hall',584,130,'access','One of the wheelchair-access points marked on the Main Building map.'],
    ['wheelchairDining','Wheelchair access · dining',681,236,'access','One of the wheelchair-access points marked in the dining area.'],
    ['earphones','Tour earphones desk',480,382,'facility','A tour earphones desk is marked near the Main Entrance.'],
    ['giftShop','GEM Gift Shop',735,203,'shop','The Main Building map identifies the museum gift shop here.'],
    ['atm','ATM',774,219,'facility','The Main Building map marks an ATM near the dining and retail area.'],
    ['artspace','GEM Artspace',784,260,'landmark','One of the GEM Artspace markers on the Main Building map.']
  ];

  const layers=Object.fromEntries(Object.entries(dimensions).map(([id,[width,height,title]])=>{
    const plan=gemAtlas[id];
    const zones=plan.areas.map(([key,name,kind,polygon,drill,x,y])=>{
      const number=id==='gallery'?Number(key.slice(1)):0;
      const period=number?periods[Number(kind.at(-1))]:null;
      const theme=number?themes[number-1]:'';
      const description=period
        ? `The official map places this gallery in the ${theme.toLowerCase()} band. ${period[0]} · ${period[1]}.`
        : featureDetails[key]?.[1] ?? `${name} is labeled on the ${title} plan.`;
      const icon=featureDetails[key]?.[0] ?? (id==='boats'?'boat':id==='gallery'?'museum':'landmark');
      return {id:key,name,kind,polygon,drill,x,y,period,theme,description,icon,detail:id==='gallery'?1:0};
    });
    const places=Object.entries(atlasPlaces).filter(([,place])=>place.layer===id).map(([key,place])=>{
      const record=landmarkDetails[key];
      const icon=record?.[0] ?? (key.startsWith('cafe')?'dining':'shop');
      const description=record?.[1] ?? `${place.name} is listed in the ${icon==='dining'?'restaurants and cafés':'retail shops'} legend on the Main Building map.`;
      return {id:key,...place,icon,description,detail:['ramses','sanElHagar','tutExit','boatExit'].includes(key)?1:2};
    });
    if (id==='hall') {
      places.push(...facilities.map(([key,name,x,y,icon,description])=>({id:key,name,x,y,icon,description,detail:key==='mainEntrance'?1:2})));
    }
    return [id,{...plan,width,height,title,zones,places}];
  }));
  return {layers,periods};
})();
