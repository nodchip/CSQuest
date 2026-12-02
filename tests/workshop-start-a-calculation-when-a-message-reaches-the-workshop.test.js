import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {eventDrivenChannelWork} from '../src/workshop-start-a-calculation-when-a-message-reaches-the-workshop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=eventDrivenChannelWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.event.run([trials.event.answer].flat()).plot.rows.map(r=>r[2]),["宛先に送る","届いた依頼を担当へ回す","結果をID付きで渡す"]);
 assert.deepEqual(trials.reply.run([trials.reply.answer].flat()).plot.rows.map(r=>r[2]),["A: 8","B: 12"]);
 assert.deepEqual(trials.transport.run([trials.transport.answer].flat()).plot.rows.map(r=>r[1]),["決めた窓口へデータを渡す","届け先へ送る。順に届く印の列は、どこまでが一件か別に決める","離れた処理を呼び、渡す値と対応する答えを扱う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-start-a-calculation-when-a-message-reaches-the-workshop';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-why-the-guild-ledger-stops-answering"]),false);
 assert.equal(visible(["workshop-judge-the-fastest-open-route-before-advising-travelers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(eventDrivenChannelWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-start-a-calculation-when-a-message-reaches-the-workshop";
 const trials=[[[["wait","run"],"計算台 手待ち"],[["blue","wait","wait","wait","run"],"青の答え 8"]],[[["advance","oldest","run"],"青の頼み手に赤の答え"],[["reset","advance","stamp","advance","advance","stamp","run"],"届けた返事 赤12、青8"]],[[["piece","run"],"読めた伝言 0通"],[["piece","run"],"読めた伝言 2通"]]];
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
