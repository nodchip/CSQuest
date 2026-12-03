import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideLanternLifecycleTrials,lanternLifecyclePlans,lanternLifecycleTotal} from '../src/guide-lantern-lifecycle.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideLanternLifecycleTrials;
 assert.deepEqual(lanternLifecyclePlans.map(plan=>lanternLifecycleTotal(plan,0.2)),[77,96]);
 assert.deepEqual(lanternLifecyclePlans.map(plan=>lanternLifecycleTotal(plan,0.5)),[167,132]);
 assert.equal(trials.totals.run([1]).ok,false);
 assert.equal(trials.network.run([1]).plot.rows.length,3);
 assert.match(trials.guidelines.run([0]).lines[0],/共用の設備をどう数えたか/);
 assert.match(newEntrances['guide-lantern-lifecycle'].lesson,/ITU-T L\.1410/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-lantern-lifecycle';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-32')?.available.includes(id)??false;
 assert.equal(visible(["guide-technology-values"]),false);
 assert.equal(visible(["guide-technology-values","guide-ewaste-policy"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideLanternLifecycleTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-lantern-lifecycle";
 const expected=[
  [
   [["run"],"比べられる"],
   [["plan:short","run"],"働きか期間が違う"],
   [["plan:dim","run"],"弱い明るさ"],
  ],
  [
   [["run"],"今の灯りを修理 60、新しい灯りへ交換 24"],
   [["scope:full","run"],"今の灯りを修理 77、新しい灯りへ交換 96"],
  ],
  [
   [["run"],"今の灯りを修理 77、新しい灯りへ交換 96"],
   [["town:high","run"],"今の灯りを修理 167、新しい灯りへ交換 132"],
  ],
  [
   [["run"],"板 5、中継所 0、工房 0、合計 5"],
   [["scope:all","run"],"板 5、中継所 9、工房 12、合計 26"],
   [["scope:share","run"],"板 5、中継所 3、工房 4、合計 12"],
  ],
  [
   [["run"],"修理して使う 300、交換して使う 120"],
   [["record:water","run"],"交換用の材料 5、今の灯りの材料を残す 1"],
   [["record:workers","run"],"当番が変わってからの様子 まだ聞いていない"],
   [["record:returns","run"],"引き取った 4、直せた 2、行き先を調べている 2"],
  ],
  [
   [["run"],"どの数を足したか分からない"],
   [["notes:trace","run"],"三年間に0.2で換え、作る・使う・片づけの三つを数えた"],
  ],
  [
   [["run"],"同じ明るさのまま続く"],
   [["spare:missing","run"],"予備の灯りを先に手配する"],
   [["method:replace","run"],"使う間の負担と道具の行き先を控える"],
  ],
 ];
 for(const [stage,comparisons] of expected.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
