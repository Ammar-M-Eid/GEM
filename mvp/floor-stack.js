'use strict';

const buildingFloors=['hall','first','second','gallery'];
const floorNames={hall:'Ground floor',first:'Floor 1',second:'Floor 2',gallery:'Floor 3'};
const floorHighlights={
  hall:'Grand Hall · Grand Stairs · information and restrooms',
  first:'Temporary Exhibition · Mixed Reality Hall',
  second:'Children’s Museum · sample family rest area',
  gallery:'Main Galleries · routes to the Tutankhamun Galleries'
};

function floorContents(layer) {
  const links=layer==='hall'?'Elevators and stairs':layer==='second'||layer==='gallery'?'Elevator and sample ramp':'Elevator';
  return `<p class="floor-contents"><strong>${floorNames[layer]}</strong> ${floorHighlights[layer]}<small>${links} in this model · <a href="https://gem.eg/visit/accessibility/" target="_blank" rel="noopener">GEM accessibility information</a></small></p>`;
}
function floorStackDrawing(selected,data) {
  const floorY=layer=>324-buildingFloors.indexOf(layer)*80;
  const point=node=>{
    const {width,height}=gemLayers[node.layer];
    const x=node.x/width,y=node.y/height;
    return [100+x*373+y*105,floorY(node.layer)+x*8-y*45];
  };
  const links=data.active.legs.filter(leg=>buildingFloors.includes(gemNodes[leg.from].layer)&&buildingFloors.includes(gemNodes[leg.to].layer));
  function drawLeg(leg,className) {
    const a=point(gemNodes[leg.from]),b=point(gemNodes[leg.to]);
    return `<path d="M ${a.join(' ')} L ${b.join(' ')}" class="${className}"/>`;
  }
  const busy=gemEdges.filter(([a,b,,zone])=>zoneSnapshot()[zone]==='busy'&&buildingFloors.includes(gemNodes[a].layer)&&gemNodes[a].layer===gemNodes[b].layer);
  return `<figure class="floor-stack" aria-label="Illustrative 3D floor stack with itinerary stops and floor connections">
    <svg viewBox="0 0 650 382" role="img" aria-label="Selected floor: ${floorNames[selected]}">
    ${buildingFloors.map(layer=>{
      const y=floorY(layer);
      return `<g class="stack-slab ${selected===layer?'is-selected':''}">
        <path class="stack-depth" d="M100 ${y} 473 ${y+8} 578 ${y-37}v12l-105 45-373-8Z"/>
        <path class="stack-face" d="M100 ${y} 473 ${y+8} 578 ${y-37} 205 ${y-45}Z"/>
        <text x="26" y="${y-2}">${floorNames[layer]}</text>
      </g>`;
    }).join('')}
    ${busy.map(([from,to])=>drawLeg({from,to},'stack-busy')).join('')}
    ${links.map(leg=>drawLeg(leg,gemNodes[leg.from].layer===gemNodes[leg.to].layer?'stack-route':'stack-route stack-transfer')).join('')}
    ${state.plan.map((id,index)=>{
      const node=gemNodes[id];
      if (!buildingFloors.includes(node.layer)) return '';
      const [x,y]=point(node);
      return `<g class="stack-pin ${selected===node.layer?'is-selected':''}"><title>${html(node.name)}</title><circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y+4}">${index+1}</text></g>`;
    }).join('')}
    ${buildingFloors.includes(gemNodes[data.origin].layer)?`<circle class="stack-position" cx="${point(gemNodes[data.origin])[0]}" cy="${point(gemNodes[data.origin])[1]}" r="7"><title>Start position</title></circle>`:''}
    </svg><figcaption>Sample geometry and placements. Numbered dots are itinerary stops. Dashed lines mark floor changes.</figcaption></figure>`;
}
