import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLanternMeaningsTrials} from '../src/workshop-lantern-meanings.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLanternMeaningsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[2,0,3],1,0,2,1]);
 assert.equal(trials.trees.run([0,2,3]).ok,false);
 assert.equal(trials.trees.run([2,0,3]).plot.rows[3][1],'≥ (oil, 2)');
 assert.equal(trials.steps.run([1]).plot.rows[2][1],'2 ≥ 2 → 真 ／ oil に 0 を書く ／ 知らせを送る 点灯');
 assert.ok(trials.mapping.run([0]).plot.rows.every(r=>r[1]===r[2]));
 assert.match(trials.conditions.run([2]).plot.rows[2][2],/-1のまま/);
 assert.deepEqual(trials.observation.run([1]).plot.rows,[['作業A','1','点灯 → 確認'],['作業B','1','確認 → 点灯']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-lantern-meanings';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-module-boundaries"]),false);
 assert.equal(visible(["workshop-passing-lanterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopLanternMeaningsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-lantern-meanings";
 const trials=[[[["run"],"係へ届く知らせ 点灯"],[["layout:ready","run"],"係へ届く知らせ 待機"],[["oil:two","run"],"油の札に残った数 0"]],[[["run"],"終わった時の油 1杯"],[["oil:two","run"],"残りの数 0 を控える"],[["oil:five","run"],"終わった時の油 3杯"]],[[["run"],"巻物を動かした結果 0杯、待機"],[["oil:two","run"],"控えの見込み 0杯、点灯"],[["oil:five","run"],"巻物を動かした結果 3杯、点灯"]],[[["run"],"残った札は0以上か はい"],[["oil:five","run"],"残った札の数 3"],[["oil:wrong","run"],"残った札は0以上か いいえ"]],[[["run"],"点灯 → 確認"],[["order:second","run"],"確認 → 点灯"]]];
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
