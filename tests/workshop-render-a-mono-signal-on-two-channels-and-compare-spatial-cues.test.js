import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {stereoPanningAndSpatialCues} from '../src/workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=stereoPanningAndSpatialCues;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["約0.195","約0.707","約0.981"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["２チャンネルの配分を変える","耳の位置や頭の形により手がかりが変わる","距離や前後・高さの判断に必要な場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-text-contrast-and-group-related-parts-of-a-route-notice"]),false);
 assert.equal(visible(["workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(stereoPanningAndSpatialCues).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues";
 const trials=[[[["run"],"左へ送る音の強さ 0.981"],[["place:middle","run"],"両方が同じ"],[["place:right","run"],"右へ送る音の強さ 0.981"]],[[["run"],"右に音が届く遅れ なし"],[["sound:path","run"],"四拍遅れて届く"],[["signals:card","run"],"札を見て左の門へ行ける"]]];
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
