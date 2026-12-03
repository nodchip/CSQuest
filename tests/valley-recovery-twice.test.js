import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyRecoveryTwiceTrials} from '../src/valley-recovery-twice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyRecoveryTwiceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,[1,0,2],1,2]);
 assert.deepEqual(trials.order.run([1,0,2]).plot.rows.map(row=>row[2]),['20／0','20／0','28／30','25／50']);
 assert.deepEqual(trials.repeat.run([2]).plot.rows.at(-1).slice(1,3),['12／10','20／60']);
 assert.match(trials.repeat.run([2]).plot.rows[1][3],/CLR 50 の次はLSN 20/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-recovery-twice';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='recovery-foundations')?.available.includes(id)??false;
 assert.equal(visible(["valley-equivalent-ledgers"]),false);
 assert.equal(visible(["valley-before-page"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyRecoveryTwiceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="valley-recovery-twice";
 const trials=[[[["run"],"どちらが済んだか分からない"],[["clue:copies","run"],"甲の仕事だけ完了の印が残る"]],[[["before:undo","run"],"先に残った控えを調べる必要がある"],[["before:review","next:undo","last:replay","run"],"頁は控えと合う。済まなかった仕事が残る"],[["next:replay","last:undo","run"],"済まなかった仕事を戻し始めた"]],[[["run"],"Bの頁に入った最後の控え まだない"],[["length:2","run"],"Aの頁に残った数 12、Bの頁に残った数 20"],[["length:3","run"],"Bの頁に残った数 25"],[["length:4","run"],"Bの頁に残った数 28"]],[[["run"],"Bの頁に残った数 20、二度目の復旧 途中"],[["length:10","run"],"Bの頁に残った数 28"],[["length:11","run"],"Bの頁に残った数 25"],[["length:13","run"],"Aの頁に残った数 12、Bの頁に残った数 20、二度目の復旧 完了"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
