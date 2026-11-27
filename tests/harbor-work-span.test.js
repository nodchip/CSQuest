import test from 'node:test';
import assert from 'node:assert/strict';
import {runLanternSchedule,harborWorkTrials} from '../src/harbor-work-span.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {harborQuestGroups} from '../src/harbor-quest-groups.js';

const edges=[['A','C'],['B','C'],['C','D']];
const id='harbor-work-span';

test('仕事量は８刻、２人の完了時刻とクリティカルパスは７刻',()=>{
 assert.equal(runLanternSchedule(edges,1).time,8);
 for(const workers of [2,3,4])assert.deepEqual(runLanternSchedule(edges,workers),{
  time:7,timeline:[{id:'A',start:0,end:4},{id:'B',start:0,end:1},{id:'C',start:4,end:6},{id:'D',start:6,end:7}],waiting:[],premature:[],
 });
 assert.match(harborWorkTrials.bounds.run([0]).lines.join(' '),/8 刻.*7 刻/);
});

test('循環は前提がそろわず、不足した依存は早すぎる計算につながる',()=>{
 const cycle=runLanternSchedule([...edges,['D','A']],2);
 assert.deepEqual(cycle.waiting,['A','C','D']);
 assert.deepEqual(cycle.timeline,[{id:'B',start:0,end:1}]);
 assert.deepEqual(runLanternSchedule([['B','C'],['C','D']],2).premature,['C']);
 assert.match(harborWorkTrials.timeline.run([2]).lines[0],/C を始めた時点で/);
 assert.equal(runLanternSchedule([...edges,['A','D']],2).time,7);
});

test('必要な依存を残したまま待ちを減らし、仕事のまとまりを比べる',()=>{
 assert.equal(runLanternSchedule([...edges,['A','B']],2).time,8);
 assert.match(harborWorkTrials.repair.run([2]).lines[1],/7 刻.*31/);
 assert.match(harborWorkTrials.repair.run([0]).lines[1],/使う計算結果がまだありません/);
 const expectedTimes=[12,7,13];
 for(const [index,time] of expectedTimes.entries()){
  assert.match(harborWorkTrials.grain.run([index]).lines[0],new RegExp(time+' 刻で終わります'));
 }
});

test('段階の判定が一致し、港の道と出航の順番を調べると開く',()=>{
 const quest=newEntrances[id],trials=Object.values(harborWorkTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  for(const choice of [[],[0],[1],[2],[3],[4],[5],[1,3,4],[1,3,4,5],[1,2,3,4],[4,3,1]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,index,choice));
  }
 }
 const available=completed=>harborQuestGroups(completed,false).find(({id})=>id==='local').available.includes(id);
 assert.equal(available([]),false);
 assert.equal(available(['harbor-dependencies']),true);
});
