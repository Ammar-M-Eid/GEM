'use strict';

const previsitSubjects = [
  ['History','Dynasties & history','Timelines and the people behind them','gem-galleries.jpg'],
  ['Icons','Royal monuments','Landmark statues and royal imagery','gem-staircase-statues.jpg'],
  ['Craft','Objects & materials','How objects were made and decorated','gem-exhibition-hall.jpg'],
  ['Discovery','Everyday life','Ordinary objects and the stories they tell','gem-galleries.jpg'],
  ['Beliefs','Beliefs & rituals','Symbols, stories and ceremonial objects','gem-atrium.jpg'],
  ['Boats','Boats & engineering','Ancient boats and construction','gem-obelisk-plaza.jpg']
];
const previsitMotivations = [
  ['education','Learn something new','Follow stories and explanations','gem-exhibition-hall.jpg'],
  ['history','Explore history','Focus on periods, rulers and context','gem-staircase-statues.jpg'],
  ['entertainment','Enjoy a memorable outing','Mix highlights and shared activities','gem-atrium.jpg'],
  ['photography','Look for photo opportunities','Prioritize architecture and open views','gem-interior-statues.jpg'],
  ['relax','Take it slowly','Build in quieter stops and room to pause','gem-obelisk-plaza.jpg']
];
const previsitGroups = [
  ['solo','Solo','Explore at your own pace'],['partner','Partner','A route for two'],
  ['friends','Friends','Make time for shared highlights'],['family','Family','Mix discovery with shorter stops'],
  ['group','Group','Balance different interests and must-sees']
];

const extraVisitStops=[
  {id:'boatFirst',name:'Khufu’s Boats Museum',area:'GEM Complex · Boats Museum',group:'galleries',mark:'●',time:25,access:true,image:'gem-obelisk-plaza.jpg',interests:['Boats','Craft','History','Family'],quest:'Look at the form of the vessel and talk about how its parts fit together.'},
  {id:'tutLifestyle',name:'Tutankhamun Galleries',area:'Main Building · Third floor',group:'royal',mark:'◆',time:30,access:true,image:'gem-galleries.jpg',interests:['Icons','History','Beliefs','Discovery'],quest:'Choose an object that helps you imagine everyday life in the royal household.'},
  {id:'merenptah',name:'Victory Column of Merenptah',area:'Main Building · Grand Hall',group:'royal',mark:'◆',time:10,access:true,image:'gem-atrium.jpg',interests:['Icons','History','Craft'],quest:'Look for a detail that tells you this object was designed to be seen from a distance.'}
];

const demoStopDescriptions={
  atrium:'Start with the Grand Hall landmarks.',stair:'Take time to look at the monumental staircase and its sculpture displays.',
  daily:'Look at everyday objects in the Main Galleries.',craft:'Compare materials and techniques in a gallery stop.',
  royal:'Look for royal symbols and objects in the galleries.',plaza:'Allow time for an outdoor campus stop.',
  hall:'Pause to look at the museum’s architecture.',stories:'Make time to explore symbols and stories in the galleries.',
  boatFirst:'Spend time at the boat exhibits shown on the visitor plan.',tutLifestyle:'Explore a section of the Tutankhamun Galleries.',
  merenptah:'Take a short stop at the column marked on the Grand Hall map.'
};
const motivationTags={
  education:['Discovery','Craft','Beliefs'],history:['History','Icons','Beliefs'],
  entertainment:['Family','Icons','Discovery'],photography:['Views','Icons'],relax:['Quiet','Views']
};

function selections(value) {
  return Array.isArray(value) ? value : value ? [value] : [];
}
function visitDuration(item,pace) { return pace==='relaxed' ? Math.ceil(item.time*1.25) : item.time; }
function rankVisitPlans({attractions,minutes,origin,visitors,stepFree,reducedWalking,groupType,route,exitRoute,pace='balanced',excluded=[]}) {
  const neighbors=new Map();
  function walking(from,to) {
    const key=`${from}:${to}`;
    if (!neighbors.has(key)) neighbors.set(key,route(from,to,{stepFree}).minutes);
    return neighbors.get(key);
  }
  const required=[...new Set(visitors.flatMap(person=>selections(person.must)))];
  const eligible=attractions.filter(item=>(!stepFree||item.access)&&(!excluded.includes(item.id)||required.includes(item.id)));
  const profiles=visitors.map(person=>[...new Set(person.subjects??[])]);
  const companions=selections(groupType);
  const groupPreferences=[...new Set(companions.flatMap(type=>type==='family'||type==='group'?['Family']:type==='friends'?['Discovery']:[]))];
  const exitTimes=new Map();
  function exitMinutes(id) {
    if (!exitTimes.has(id)) exitTimes.set(id,exitRoute?.(id,{stepFree}).minutes??0);
    return exitTimes.get(id);
  }
  const ranked=new Map();
  const shortest=new Map();
  function search(stops,last,visitTime,walkTime,points,mask=0) {
    if (mask) {
      const key=`${mask}:${last}`;
      if ((shortest.get(key)??Infinity)<=walkTime) return;
      shortest.set(key,walkTime);
      const ids=stops.map(item=>item.id);
      const individual=profiles.map(preferences=>stops.filter(item=>item.interests.some(tag=>preferences.includes(tag))).length);
      const exit=exitMinutes(last);
      const score=points+Math.min(...individual)*3-(walkTime+exit)*(reducedWalking?1.65:.36);
      const candidate={ids,walking:walkTime,visiting:visitTime,exit,total:walkTime+visitTime+exit,score,missing:required.filter(id=>!ids.includes(id))};
      if (candidate.total<=minutes && (!ranked.has(mask)||candidate.score>ranked.get(mask).score)) ranked.set(mask,candidate);
    }
    if (minutes===Infinity && stops.length>=Math.max(4,required.length)) return;
    for (const [index,item] of eligible.entries()) {
      const bit=1<<index;
      if (mask&bit) continue;
      const walkingTime=walking(last,item.id);
      const dwell=visitDuration(item,pace);
      if (walkTime+visitTime+walkingTime+dwell>minutes) continue;
      const matches=profiles.reduce((total,prefs)=>total+Math.min(2,item.interests.filter(tag=>prefs.includes(tag)).length),0)/Math.max(1,profiles.length);
      const motive=visitors.reduce((total,person)=>total+Number(item.interests.some(tag=>selections(person.motivation).some(reason=>motivationTags[reason]?.includes(tag)))),0)/Math.max(1,visitors.length);
      const rating=4+matches*4+motive*3+(groupPreferences.some(preference=>item.interests.includes(preference))?1.5:0)
        +(companions.includes('family')&&item.time<=15?1:0);
      search([...stops,item],item.id,visitTime+dwell,walkTime+walkingTime,points+rating,mask|bit);
    }
  }
  search([],origin,0,0,0);
  const candidates=[...ranked.values()].sort((a,b)=>a.missing.length-b.missing.length||b.score-a.score||a.walking-b.walking);
  const empty={ids:[],walking:0,visiting:0,exit:0,total:0,missing:required};
  const best=candidates[0]??empty;
  const other=candidates.slice(1);
  const backup=other.find(plan=>plan.missing.length===best.missing.length&&plan.walking+plan.exit<best.walking+best.exit)
    ??other.find(plan=>plan.missing.length===best.missing.length)??other[0]??null;
  return {best,backup};
}

function previsitCatalog() {
  return catalog.map(item=>({
    ...item,
    description:demoStopDescriptions[item.id],
    categories:[item.group,item.area],
    location:gemNodes[item.id]?.name??item.area,
    interests:[...item.interests,...(['atrium','hall','plaza'].includes(item.id)?['Views']:[]),...(item.id==='stories'?['Beliefs']:[])],
    accessibility:{stepFreeInDemo:item.access}
  }));
}
