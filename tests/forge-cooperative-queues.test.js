import assert from 'node:assert/strict';
import test from 'node:test';
import {
 cooperativeTimeline,cooperativeTrials,counterTimeline,dispatchPackets,futexTrace,projectTimeline,waitingTimeline,
} from '../src/forge-cooperative-queues.js';
import {newEntrances} from '../src/new-entrances.js';

test('a voluntary yield and an asynchronous wait each let a different job run sooner',()=>{
 assert.deepEqual(cooperativeTimeline(false),{shortStart:6,shortEnd:7,longEnd:6});
 assert.deepEqual(cooperativeTimeline(true),{shortStart:2,shortEnd:3,longEnd:7});
 assert.deepEqual(waitingTimeline(false),{otherStart:5,otherEnd:7,waitingEnd:5});
 assert.deepEqual(waitingTimeline(true),{otherStart:1,otherEnd:3,waitingEnd:5});
});

test('compare-and-wait observes an early release, and waking is independent of acquiring',()=>{
 assert.deepEqual(futexTrace({releasedBeforeWait:true,compare:false}),{waitResult:'待機',wakeCount:0,acquired:false});
 assert.deepEqual(futexTrace({releasedBeforeWait:true}),{waitResult:'EAGAIN',wakeCount:0,acquired:true});
 assert.deepEqual(futexTrace(),{waitResult:'待機',wakeCount:1,acquired:true});
 assert.deepEqual(futexTrace({competing:true}),{waitResult:'待機',wakeCount:1,acquired:false});
});

test('disk movement and equal-sized packet dispatch are evaluated against different metrics',()=>{
 assert.match(cooperativeTrials.disk.run([1]).lines[0],/移動 118.*移動 60/);
 assert.deepEqual(dispatchPackets(false),{sent:['A','A','A','A','B'],firstB:5});
 assert.deepEqual(dispatchPackets(true),{sent:['A','B','A','A','A'],firstB:2});
 assert.equal(cooperativeTrials.network.run([1]).lines[0],'Bの札が届きません。');
});

test('parallel work saves time only when respecting resources and prerequisites',()=>{
 assert.deepEqual(projectTimeline([['A',0,1],['B',3,1],['C',5,2]]),{possible:true,finish:7});
 assert.deepEqual(projectTimeline([['A',0,1],['C',0,2],['B',3,1]]),{possible:true,finish:5});
 assert.deepEqual(projectTimeline([['A',0,1],['C',0,1],['B',3,1]]),{possible:false,finish:null});
 assert.deepEqual(projectTimeline([['A',0,1],['B',2,2],['C',0,2]]),{possible:false,finish:null});
});

test('waiting-time promotion preserves the first deadline and starts the waiting visitor on time',()=>{
 const report=rule=>Object.fromEntries(counterTimeline(rule).map(({name,finish})=>[name,finish]));
 assert.deepEqual(report(0),{甲:2,乙:4,丙:5,丁:6,戊:7});
 assert.deepEqual(report(1),{甲:2,丙:3,丁:4,戊:5,乙:7});
 assert.deepEqual(report(2),{甲:2,丙:3,丁:4,乙:6,戊:7});
});

test('all eight stages accept exactly the validated option and reject double selection',()=>{
 const stages=newEntrances['forge-cooperative-queues'].scenarios;
 for(const [index,[key,trial]] of Object.entries(cooperativeTrials).entries()){
  assert.equal(stages[index].operationTrial,'os-cooperative-'+key);
  assert.deepEqual(stages[index].answer,[trial.answer]);
  assert.equal(trial.choices.length,3);
  assert.deepEqual([0,1,2].map(option=>trial.run([option]).ok),[0,1,2].map(option=>option===trial.answer));
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
 assert.equal(stages.length,8);
});


test('the text and trial agree on what happens to the letter for B',()=>{
 const id='forge-cooperative-queues',q=newEntrances[id],scene=q.scenarios[5];
 assert.equal(q.choiceLabels?.[5],undefined);
 assert.match(scene.choices[1],/Bの札は次の便に回す/);
 assert.match(cooperativeTrials.network.run([1]).lines[0],/Bの札が届きません/);
 assert.match(q.choiceFeedback[5][1],/Bは次の便を待ちます/);
});
