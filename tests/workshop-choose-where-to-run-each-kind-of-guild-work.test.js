import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {applicationDomainsAndDesigns} from '../src/workshop-choose-where-to-run-each-kind-of-guild-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=applicationDomainsAndDesigns;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.local.run([trials.local.answer].flat()).plot.rows.map(r=>r[2]),["一台の中の複数コア","出来事で始める活動","複数要素を処理する仕組み"]);
 assert.deepEqual(trials.larger.run([trials.larger.answer].flat()).plot.rows.map(r=>r[2]),["接続・容量・故障の範囲","立ち上がり・費用・データの条件","異なる相手と規則、通信断"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[1]),["工房内の一台から持ち出さない","多数の札に同じ処理を行う","遠くと一時的に連絡できないことがある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-where-to-run-each-kind-of-guild-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-start-a-calculation-when-a-message-reaches-the-workshop"]),false);
 assert.equal(visible(["workshop-finish-the-running-total-one-round-at-a-time"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(applicationDomainsAndDesigns).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-where-to-run-each-kind-of-guild-work";
 const trials=[[[["bell","run"],"鈴の様子 荷を待つ"],[["arrive","tags","scale","run"],"札と秤 数え終わり・点検済み"]],[[["local","measure","run"],"調べ終わるまで 12刻"],[["towers","measure","run"],"調べ終わるまで 8刻"],[["rental","measure","run"],"貸し賃 9枚"]],[[["out","measure","run"],"工房の外へは出せない"],[["serial","measure","run"],"調べ終わるまで 12刻"],[["many","measure","run"],"調べ終わるまで 4刻"]]];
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
