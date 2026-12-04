import {readFileSync} from 'node:fs';
import {parse} from 'acorn';
import {newEntrances} from '../src/new-entrances.js';
import {getWorkshopExperiment} from '../src/workshop-experiments.js';
import {replayWorkshopTrial,workshopExperimentLimit} from '../src/replay-workshop-trial.js';
import {experimentReviewReason} from '../src/quest-question-review.js';

const lostUpdate=['A:read','B:read','A:write','B:write'];
const gestureAndActionFixtures={
 'workshop-cistern-views':[
  ['pour'],['pour','pour','pour'],['pour','latch','pour','latch'],['release'],
 ],
 'workshop-shared-counter':[
  lostUpdate,['A:add','B:add'],
  ['A:lock','A:read','B:lock','A:write','A:unlock','B:lock','B:read','B:write','B:unlock'],
  [...lostUpdate,'clear','A:add','B:add'],
 ],
 'workshop-ordered-crafts':[
  ['cool','run','cool','remove','heat','cool','hook','run'],
  ['hook','heat','cool','run','heat','cool','hook','run'],
  ['addTwo','addThree','run','addThree','addTwo','run','setFour','double','run','double','setFour','run'],
  ['continue','run','stop','run','second','run','pass','run'],
 ],
 'workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll':[
  ['swipeLeft','vertical'],['cancel','previous','next'],
 ],
 'workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser':[
  ['east','east','west','restart','wait','east','east'],['east','save','restart','restore','west'],
 ],
};

function findTrialArray(node) {
 if(!node||typeof node!=='object')return null;
 if(node.type==='VariableDeclarator'&&node.id.name==='trials'&&node.init?.type==='ArrayExpression')return node.init;
 for(const value of Object.values(node)){
  if(!value||typeof value!=='object')continue;
  const found=Array.isArray(value)?value.map(findTrialArray).find(Boolean):findTrialArray(value);
  if(found)return found;
 }
 return null;
}

function literalArray(node) {
 if(node?.type==='Literal')return node.value;
 if(node?.type==='ArrayExpression')return node.elements.map(literalArray);
 return null;
}

function fixtureHistories(id) {
 if(Object.hasOwn(gestureAndActionFixtures,id))return gestureAndActionFixtures[id];
 let source;
 try{source=readFileSync(new URL(`./${id}.playwright.js`,import.meta.url),'utf8');}
 catch(error){if(error.code==='ENOENT')return [];throw error;}
 const expression=`(${source.trim().replace(/;$/,'')}\n)`;
 const data=literalArray(findTrialArray(parse(expression,{sourceType:'module',ecmaVersion:'latest'})));
 return data?.map(stage=>Array.isArray(stage)&&stage.every(entry=>Array.isArray(entry?.[0])&&entry[0].every(action=>typeof action==='string'))?
  stage.flatMap(entry=>entry[0]):null)??[];
}

function conditionActions(text,controls) {
 for(const [action,label] of controls){
  if(text===label)return [action];
  if(!text.startsWith(label+'、'))continue;
  const rest=conditionActions(text.slice(label.length+1),controls);
  if(rest)return [action,...rest];
 }
 return null;
}

function measurementHistory(initial) {
 const controls=Object.entries(initial.controls).filter(([action,label])=>action.includes(':')&&label.includes('：'));
 if(!controls.length||!initial.pending.length)return null;
 const remaining=initial.pending.map(condition=>conditionActions(condition,controls));
 if(remaining.some(actions=>actions===null))return null;
 const field=action=>action.split(':')[0];
 const values=new Map();
 for(const [action] of controls)if(!values.has(field(action)))values.set(field(action),action);
 const history=[];
 const modifications=actions=>actions.filter(action=>values.get(field(action))!==action);
 while(remaining.length){
  remaining.sort((a,b)=>modifications(a).length-modifications(b).length);
  for(const action of modifications(remaining.shift())){
   history.push(action);values.set(field(action),action);
  }
  history.push('run');
 }
 return history;
}

function eventKey(state) {
 return JSON.stringify([state.event,[...state.done].sort()],(_,value)=>
  value instanceof Set?[...value].sort():value instanceof Map?[...value]:value);
}

function nextObservation(experiment,stage,current,actions) {
 const queue=[current],seen=new Set([eventKey(current.state)]);
 for(let i=0;i<queue.length&&i<2000;i++){
  const {state,history}=queue[i];
  if(history.length>=workshopExperimentLimit)continue;
  for(const action of actions){
   let candidate;
   try{[candidate]=experiment.apply(structuredClone(state),action,stage);}
   catch{continue;}
   const key=eventKey(candidate);
   if(seen.has(key))continue;
   seen.add(key);
   const next={state:candidate,history:[...history,action]};
   if(candidate.done.length>current.state.done.length)return next;
   queue.push(next);
  }
 }
 return null;
}

function eventHistory(experiment,stage) {
 const start=experiment.start(stage);
 if(!Object.hasOwn(start,'event')||!Array.isArray(start.done))return [];
 const actions=Object.keys(experiment.controls(stage));
 let current={state:start,history:[]};
 while(!experiment.complete(stage,current.state)&&current.history.length<workshopExperimentLimit){
  const next=nextObservation(experiment,stage,current,actions);
  if(!next)break;
  current=next;
 }
 return current.history;
}

export function reviewEveryExperiment(){
 const rows=[];
 for(const [id,quest] of Object.entries(newEntrances)){
  const experiment=getWorkshopExperiment(id);
  if(!experiment)continue;
  let fixtures;
  for(const [stage,scene] of quest.scenarios.entries()){
   const initial=replayWorkshopTrial(experiment,stage);
   if(!initial)continue;
   const measurements=measurementHistory(initial);
   let playback=measurements&&replayWorkshopTrial(experiment,stage,measurements);
   const measured=playback?.done===true;
   if(!playback?.done){
    fixtures??=fixtureHistories(id);
    if(fixtures[stage])playback=replayWorkshopTrial(experiment,stage,fixtures[stage]);
   }
   if(!playback?.done)playback=replayWorkshopTrial(experiment,stage,eventHistory(experiment,stage));
   const reason=scene.reason??(playback.done?experimentReviewReason(playback):'');
   rows.push({id,stage:stage+1,measurement:measured,done:playback.done,reason,prompt:initial.prompt});
  }
 }
 return rows;
}
