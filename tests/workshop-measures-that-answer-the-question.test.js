import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMeasuresThatAnswerTheQuestionTrials} from '../src/workshop-measures-that-answer-the-question.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMeasuresThatAnswerTheQuestionTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.reception.run([trials.reception.answer].flat()).plot.rows.map(r=>r[2]),["2.5拍","3.0拍"]);
 assert.deepEqual(trials.reception.run([trials.reception.answer].flat()).plot.rows.map(r=>r[3]),["4拍","3拍"]);
 assert.deepEqual(trials.distribution.run([trials.distribution.answer].flat()).plot.rows.map(r=>r[1]),["4.4拍","4.4拍"]);
 assert.deepEqual(trials.distribution.run([trials.distribution.answer].flat()).plot.rows.map(r=>r[3]),["50拍","12拍"]);
 assert.deepEqual(trials.throughput.run([trials.throughput.answer].flat()).plot.rows.map(r=>r[3]),["4.8件","4.8件"]);
 assert.deepEqual(trials.throughput.run([trials.throughput.answer].flat()).plot.rows.map(r=>r[4]),["4%","20%"]);
 assert.deepEqual(trials.metrics.run([trials.metrics.answer].flat()).plot.rows.map(r=>r[1]),["遅延の分布","成功した件数 / 時間","枠を使う割合と列の長さ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measures-that-answer-the-question';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-what-the-queue-should-protect"]),false);
 assert.equal(visible(["workshop-which-copy-should-we-read"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMeasuresThatAnswerTheQuestionTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measures-that-answer-the-question";
 const trials=[[[["tick","run"],"返事を受けた旅人 1人"],[["tick","tick","tick","run"],"平均の待ち 2.5拍"],[["batch","tick","tick","tick","run"],"平均の待ち 3.0拍"]],[[["run"],"99%が返事を受けた拍 50拍"],[["desk:west","run"],"99%が返事を受けた拍 12拍"]],[[["run"],"失敗の割合 4%"],[["desk:west","run"],"失敗の割合 20%"]],[[["run"],"残った列 0件"],[["arrivals:crowd","run"],"残った列 6件"]]];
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
