'use strict';

function visitTimeLabel() { return state.minutes===null?'No fixed time':`${state.minutes} min budget`; }

function canAddVisitStop() { return state.stage===1&&(!state.navFree||state.freeReturn===1); }

function visitStopTools() {
  if (!canAddVisitStop()) return '';
  const next=currentStop();
  const added=state.addedStop&&state.plan.includes(state.addedStop)?stop(state.addedStop):null;
  return `<section class="story-next" aria-label="Your current itinerary"><div><span class="story-step-label">${next?'Next on your route':'Itinerary'}</span><strong>${next?html(next.name):'Your trail is clear'}</strong>${added?`<small>${html(added.name)} added to your itinerary.</small>`:''}</div>${chip('Add a stop','story-add')}</section>`;
}

function eligibleVisitStop(item) {
  return catalog.includes(item)&&!state.plan.includes(item.id)&&!state.visited.includes(item.id)&&(!state.stepFree||item.access);
}

function stopInsertion(item) {
  if (!eligibleVisitStop(item)) return null;
  const pending=state.plan.filter(id=>!state.visited.includes(id));
  const origin=state.position||state.arrival;
  const previousTime=scheduleTime(pending,origin);
  let best=null;
  for (let index=pending.length?1:0;index<=pending.length;index++) {
    const route=[...pending.slice(0,index),item.id,...pending.slice(index)];
    const minutes=scheduleTime(route,origin);
    if (Number.isFinite(minutes)&&(!best||minutes<best.minutes)) best={route,minutes};
  }
  if (!best) return null;
  return {...best,extra:best.minutes-previousTime,over:state.minutes===null?0:Math.max(0,elapsed()+best.minutes-state.minutes)};
}

function openVisitStops() {
  const items=catalog.filter(eligibleVisitStop);
  const search=items.length?`<label for="story-stop-search">Search by attraction or area</label><input type="search" id="story-stop-search" autocomplete="off" placeholder="e.g. Grand Hall" aria-controls="story-stop-results"><div id="story-stop-results" class="story-stop-results" aria-live="polite">${visitStopResults(items)}</div>`:'<p>All eligible attractions are already visited or on your itinerary.</p>';
  toolDialog('Add a stop',`<p>Choose an attraction. Horus will check how much time it adds and keep your existing stops in order.</p>${search}`);
  dialog.querySelector('#story-stop-search')?.focus({preventScroll:true});
}

function visitStopResults(items) {
  return items.length?items.map(item=>chip(`<strong>${html(item.name)}</strong><small>${html(item.area)} · ${visitDuration(item,state.previsit?.pace)} min visit</small>`,'story-pick',item.id,undefined,'story-stop-option')).join(''):'<p>No attractions match that search.</p>';
}

function storyAction(action,value) {
  if (!canAddVisitStop()) return;
  if (action==='story-add') { openVisitStops();return; }
  const item=stop(value);
  const insertion=stopInsertion(item);
  if (!insertion) return;
  if (action==='story-pick') {
    toolDialog(`Add ${html(item.name)}`,`<p>${insertion.extra>=0?`${insertion.extra} min added to your route`:`${-insertion.extra} min shorter after recalculating the route`}. About ${insertion.minutes} min remaining, including your walk to an exit.</p>
      ${insertion.over?`<p class="notice">This takes your visit about ${insertion.over} min past your time budget.</p>`:''}<div class="row">${primary(insertion.over?'Add anyway':'Add to itinerary','story-confirm',value)}${chip('Choose another stop','story-add')}</div>`);
    dialog.querySelector('[data-act="story-confirm"]').focus({preventScroll:true});
  } else if (action==='story-confirm') {
    state.plan=[...state.plan.filter(id=>state.visited.includes(id)),...insertion.route];
    state.addedStop=item.id;
    save();dialog.close();
    status.textContent=`${item.name} added to your itinerary.`;
    render('[data-act="story-add"]');
  }
}

document.querySelector('#dialog').addEventListener('input',event=>{
  if (event.target.id!=='story-stop-search') return;
  const query=event.target.value.trim().toLowerCase();
  dialog.querySelector('#story-stop-results').innerHTML=visitStopResults(catalog.filter(item=>eligibleVisitStop(item)&&`${item.name} ${item.area}`.toLowerCase().includes(query)));
});
