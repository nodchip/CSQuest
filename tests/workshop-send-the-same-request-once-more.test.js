import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSendTheSameRequestOnceMoreTrials} from '../src/workshop-send-the-same-request-once-more.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSendTheSameRequestOnceMoreTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.uncertainty.run([trials.uncertainty.answer].flat()).plot.rows.map(r=>r[1]),["確認なし","確認なし"]);
 assert.deepEqual(trials.uncertainty.run([trials.uncertainty.answer].flat()).plot.rows.map(r=>r[2]),["0","1"]);
 assert.deepEqual(trials.recovered.run([trials.recovered.answer].flat()).plot.rows.map(r=>r[2]),["1","2"]);
 assert.deepEqual(trials.recovered.run([trials.recovered.answer].flat()).plot.rows.map(r=>r[3]),["1","1"]);
 assert.deepEqual(trials.effects.run([trials.effects.answer].flat()).plot.rows.map(r=>r[1]),["点いた","2","1"]);
 assert.deepEqual(trials.steps.run([trials.steps.answer].flat()).plot.rows.map(r=>r[0]),["検出","処理","復旧","それでも失敗"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-the-same-request-once-more';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-where-the-failure-begins"]),false);
 assert.equal(visible(["workshop-which-light-stays-on"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSendTheSameRequestOnceMoreTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-the-same-request-once-more";
 const trials=[[[["run"],"渡した注文 0件"],[["lost:ack","run"],"渡した注文 1件"]],[[["send","hop","hop","hop","hop","hop","hop","run"],"渡した注文 1件"],[["timeout","send","hop","hop","hop","hop","hop","hop","run"],"送り手の確認 返事が届いた"]],[[["run"],"灯り 点灯"],[["job:increment","run"],"増えた荷 2箱"],[["job:key","run"],"増えた荷 1箱"]],[[["send","timeout","run"],"窓口の知らせ まだ受け渡しは確認できない"],[["send","timeout","send","run"],"送れる回数の上限に達した"]]];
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
