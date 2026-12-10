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
  ['explorer','Discover something new','Follow details and connections','gem-exhibition-hall.jpg'],
  ['facilitator','Make this visit for someone else','Choose shared, easy-to-enjoy stops','gem-atrium.jpg'],
  ['experience','See the defining highlights','Start with landmark attractions','gem-staircase-statues.jpg'],
  ['hobbyist','Go deeper on a subject','Spend time with history and craft','gem-galleries.jpg'],
  ['recharger','Take it at an easy pace','Leave room to pause and reflect','gem-obelisk-plaza.jpg']
];
const previsitAgeGroups = [
  ['under12','12 or under','Use shorter, simpler activity prompts'],
  ['teen','13–17','Use curious, compare-and-discover prompts'],
  ['adult','18 or older','Use the standard level of detail'],
  ['mixed','Mixed ages','Use clear prompts for the whole group']
];
const previsitGroups = [
  ['solo','Solo','Explore at your own pace'],['partner','Couple','A route for two'],
  ['friends','Friends','Make time for shared highlights'],['family','Family','Mix discovery with shorter stops'],
  ['group','Group','Balance different interests and must-sees']
];

const extraVisitStops=[
  {id:'children',name:'Children’s Museum',area:'Floor 2 · Family activity',group:'galleries',mark:'●',time:22,access:true,image:'gem-exhibition-hall.jpg',interests:['Family','Discovery','Craft'],quest:'Choose a favorite activity and share what you discovered together.'},
  {id:'boatFirst',name:'Khufu’s Boats Museum',area:'GEM Complex · Boats Museum',group:'galleries',mark:'●',time:22,access:true,image:'gem-obelisk-plaza.jpg',interests:['Boats','Craft','History','Family'],quest:'Look at the form of the vessel and talk about how its parts fit together.'},
  {id:'tutLifestyle',name:'Tutankhamun Galleries',area:'Main Building · Upper floor',group:'royal',mark:'◆',time:18,access:true,image:'gem-galleries.jpg',interests:['Icons','History','Beliefs','Discovery'],quest:'Choose an object that helps you imagine everyday life in the royal household.'},
  {id:'merenptah',name:'Victory Column of Merenptah',area:'Main Building · Grand Hall',group:'royal',mark:'◆',time:10,access:true,image:'gem-atrium.jpg',interests:['Icons','History','Craft'],quest:'Look for a detail that tells you this object was designed to be seen from a distance.'}
];

const demoStopDescriptions={
  atrium:'Start with the Grand Hall landmarks.',stair:'Take time to look at the monumental staircase and its sculpture displays.',
  daily:'Look at everyday objects in the Main Galleries.',craft:'Compare materials and techniques in a gallery stop.',
  royal:'Look for royal symbols and objects in the galleries.',plaza:'Allow time for an outdoor campus stop.',
  hall:'Pause to look at the museum’s architecture.',stories:'Make time to explore symbols and stories in the galleries.',
  children:'Try hands-on discovery together. Check age guidance and sessions with GEM.',
  boatFirst:'Spend time at the boat exhibits shown on the visitor plan.',tutLifestyle:'Explore a section of the Tutankhamun Galleries.',
  merenptah:'Take a short stop at the column marked on the Grand Hall map.'
};
const motivationTags={
  explorer:['Discovery','Craft'],facilitator:['Family','Discovery'],
  experience:['Icons','Family'],hobbyist:['Craft','History'],recharger:['Quiet','Views']
};
const personaByMotivation={
  explorer:'Explorer',
  facilitator:'Facilitator',
  experience:'Experience Seeker',
  hobbyist:'Professional / Hobbyist',
  recharger:'Recharger'
};
const personaDescriptions={
  Explorer:'curious about new discoveries',
  Facilitator:'creating a good visit for someone else',
  'Experience Seeker':'here for the defining highlights',
  'Professional / Hobbyist':'ready to explore a subject in depth',
  Recharger:'looking for a relaxed pace'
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
  const profiles=visitors.map(person=>[...new Set([
    ...(person.subjects??[]),
    ...(profilesByPersona[person.persona]??[])
  ])]);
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
      const motive=visitors.reduce((total,person)=>{
        const tags=selections(person.motivation).flatMap(reason=>motivationTags[reason]??[]);
        const personaBonus=person.persona==='Recharger'&&(item.group==='rest'||item.time<=15)?1.5
          :person.persona==='Experience Seeker'&&item.group==='royal'?1.5
          :person.persona==='Facilitator'&&item.time<=25?1.2
          :person.persona==='Professional / Hobbyist'&&(item.interests.includes('Craft')||item.interests.includes('History'))?1.4
          :person.persona==='Explorer'&&item.interests.includes('Discovery')?1.3:0;
        return total+Number(item.interests.some(tag=>tags.includes(tag)))+personaBonus;
      },0)/Math.max(1,visitors.length);
      const rating=4+matches*4+motive*3.5+(groupPreferences.some(preference=>item.interests.includes(preference))?1.5:0)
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

const profilesByPersona={
  Explorer:['Discovery','Craft'],
  Facilitator:['Family','Discovery'],
  'Experience Seeker':['Icons','Family'],
  'Professional / Hobbyist':['Craft','History'],
  Recharger:['Quiet','Views']
};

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
