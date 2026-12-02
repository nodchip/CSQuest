import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTwoNewsSourcesTrials} from '../src/workshop-two-news-sources.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTwoNewsSourcesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.payload.run([0]).plot.rows,[['外の鐘','青い板','1','1','中継器'],['予約した処理','青い板','2','3','中継器'],['外の鐘','赤い板','1','1','中継器']]);
 assert.deepEqual(trials.source.run([2]).plot.rows.map(r=>r.slice(2)),[['3','1'],['3','1']]);
 assert.notEqual(...trials.source.run([2]).plot.rows.map(r=>r[1]));
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-two-news-sources';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='event-signals')?.available.includes(id)??false;
 assert.equal(visible(["workshop-starting-tools","workshop-shared-mailbox"]),false);
 assert.equal(visible(["workshop-brief-signals"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopTwoNewsSourcesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-two-news-sources";
 const trials=[[[["bell","run"],"板の数 変わらない"],[["normalize","listen","bell","run"],"青の板に足した数 1"],[["timer","run"],"青の板に足した数 2"]],[[["bell","run"],"青い板に1を足して1"],[["timer","run"],"青い板に2を足して3"],[["red","run"],"赤の板 1"]],[[["bell","timer","red","test","run"],"行き先が分からない札 板には反映されなかった"],[["reset","bell","red","timer","test","run"],"青の板 3、赤の板 1"]]];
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
