import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRequestsAcrossABridgeTrials} from '../src/workshop-requests-across-a-bridge.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRequestsAcrossABridgeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[1,2,0,3],2,0]);
 assert.deepEqual(trials.calls.run([trials.calls.answer].flat()).plot.rows.map(r=>r[3]),["幅4","幅2","エラー -32601","エラー -32602"]);
 assert.deepEqual(trials.steps.run([trials.steps.answer].flat()).plot.rows.map(r=>r[2]),["手続きに渡す橋の名","手続き名、渡す値、要求ID","同じIDの返事","幅の値または失敗時の案内"]);
 assert.deepEqual(trials.handling.run([trials.handling.answer].flat()).plot.rows.map(r=>r[2]),["北の橋の幅は4","橋の指定を確認してください","北の橋の幅としては表示しない","幅を確認できませんでした"]);
 assert.deepEqual(trials.ending.run([trials.ending.answer].flat()).plot.rows.map(r=>r[0]),["有効な橋名","存在しない橋","期限切れ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-requests-across-a-bridge';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='computer-building-blocks')?.available.includes(id)??false;
 assert.equal(visible(["workshop-sum-and-carry-gates"]),false);
 assert.equal(visible(["workshop-layers-of-a-tool"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRequestsAcrossABridgeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-requests-across-a-bridge";
 const trials=[[[["run"],"幅4"],[["bridge:south","run"],"幅2"],[["bridge:west","run"],"橋の記録がない"],[["ask:weight","run"],"頼まれた仕事を知らない"]],[[["lookup","run"],"橋番にはまだ橋の名が届いていない"],[["choose","send","lookup","deliver","run"],"幅4"]],[[["south","run"],"南の橋の札8をよけた"],[["timeout","run"],"幅は未確認"],[["reset","error","run"],"橋の指定を確認してね"],[["reset","north","run"],"北の橋の幅4"]],[[["run"],"幅4を知らせる"],[["bridge:west","run"],"橋の名を確かめる"],[["reply:lost","run"],"出発は保留"]]];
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
