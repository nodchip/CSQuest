import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {classificationMetrics,confusionCell,repairClassifiers,replayConfusionCards as replay,advanceConfusionCards as advance} from '../src/endgame-confusion-cards.js';
const narrow=['tp','tp','tp','fn','fp','tn','tn','tn'],wide=['tp','tp','tp','tp','fp','fp','tn','tn'],actions=a=>a.map(x=>`place:${x}`);
const original=['recall:wide','precision:narrow'];
test('independent expected cells, precision and recall for both fixed predictions',()=>{for(const [k,c] of [['narrow',narrow],['wide',wide]]){assert.deepEqual(Array.from({length:8},(_,i)=>confusionCell(k,i+1)),c);assert.equal(replay(k,[...actions(c),'check']).done,true);}assert.equal(replay('compare',original).step,2);assert.equal(replay('compare',original).done,false);});
test('wrong bucket and premature actions rejected; repeated reset and restore',()=>{assert.equal(replay('narrow',['place:tn']),null);assert.equal(replay('wide',['check']),null);assert.equal(replay('compare',['recall:narrow']),null);let h=[];for(let i=0;i<40;i++){h=advance('narrow',h,'place:tp');h=advance('narrow',h,'reset');assert.deepEqual(replay('narrow',JSON.parse(JSON.stringify(h))).cards,[]);}for(const a of [...actions(narrow),'check'])h=advance('narrow',h,a);assert.equal(replay('narrow',h).done,true);});

test('high accuracy can hide missed cases, and precision has a zero-denominator case',()=>{
 assert.deepEqual(classificationMetrics(repairClassifiers.baseline),{accuracy:.90,error:.10,precision:null,recall:0});
 assert.deepEqual(classificationMetrics(repairClassifiers.detector),{accuracy:.85,error:.15,precision:.40,recall:1});
 assert.equal(classificationMetrics({tp:0,fp:1,fn:0,tn:1}).recall,null);
 const history=[...original];
 for(const [wrong,correct] of [['accuracy:detector','accuracy:baseline'],['recall:baseline','recall:detector'],['precision:zero','precision:undefined']]){
  assert.equal(replay('compare',[...history,wrong]),null);
  assert.equal(replay('compare',JSON.parse(JSON.stringify(history))).done,false);
  history.push(correct);
 }
 assert.equal(replay('compare',history).done,true);
 assert.equal(advance('compare',history,'reset'),null);
});
