import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluatePlayMotivation} from '../src/workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluatePlayMotivation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["遊ぶときの目標を選び、友人と一緒に区切れる","休んでも進みを保ち、通知と再開を本人が選べる","区切る場所が分かり、あとで元の状態から戻れる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["長さだけで負担や診断を決められない","本人の経験と、繰り返して起きる日常の支障を聞く","困った人が適切な相談先を探せるようにする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament"]),false);
 assert.equal(visible(["workshop-review-fire-and-electrical-risks-before-a-local-network-game-event"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluatePlayMotivation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone";
 const trials=[[[["run"],"今回の依頼をはじめ直す"],[["mode:save","run"],"途中の依頼から続けられる"],[["notice:control","run"],"届けるかをその人が決める"]],[[["run"],"時間だけでは本人の負担は分からない"],[["report:stop","run"],"どんな助けがあるとよいかを本人に聞く"],[["report:friends","run"],"今の区切り方が本人に合っていた"]]];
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
