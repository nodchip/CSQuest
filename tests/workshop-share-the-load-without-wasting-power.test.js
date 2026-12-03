import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadWithoutWastingPower} from '../src/workshop-share-the-load-without-wasting-power.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=loadWithoutWastingPower;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.load.run([trials.load.answer].flat()).plot.rows.map(r=>r[3]),["8 pF（上限6 pFを超える）","各出力は4 pF（上限以内）"]);
 assert.deepEqual(trials.power.run([trials.power.answer].flat()).plot.rows.map(r=>r[2]),["0.50 mW","0.32 mW","0.16 mW"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[3]),["30 J","24 J","24 J","48 J","48 J","60 J"]);
 assert.deepEqual(trials.decision.run([trials.decision.answer].flat()).plot.rows.map(r=>r[1]),["4台だけが期限に間に合うが、60 Jかかる","2台なら12 sで48 J","同じ仕事に要した時間と電力を記録"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-the-load-without-wasting-power';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-prepare-two-transfers-for-one-clock"]),false);
 assert.equal(visible(["workshop-wait-until-the-signal-can-arrive"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(loadWithoutWastingPower).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-share-the-load-without-wasting-power";
 const trials=[[[["run"],"出口にかかる重さ 8、0、0"],[["0:left","1:left","2:right","3:right","run"],"合図が届くまで 最後の灯りまで2刻"]],[[["run"],"切り替えに使う力 0.50目盛り"],[["strength:soft","run"],"切り替えに使う力 0.32目盛り"],[["pace:slow","run"],"切り替えに使う力 0.16目盛り"]],[[["run"],"使った力の合計 30目盛り"],[["team:two","run"],"使った力の合計 24目盛り"],[["team:four","run"],"使った力の合計 24目盛り"],[["work:long","team:one","run"],"使った力の合計 48目盛り"],[["team:two","run"],"使った力の合計 48目盛り"],[["team:four","run"],"使った力の合計 60目盛り"]],[[["team:two","run"],"時間が2刻足りない"],[["team:four","run"],"使った力が10目盛り多い"],[["deadline:long","team:two","run"],"期限と使える力の両方に収まった"]]];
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
