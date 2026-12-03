import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideSystemFootprintTrials,footprintPlans,footprintTotal} from '../src/guide-system-footprint.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideSystemFootprintTrials;
 assert.deepEqual(footprintPlans.map(footprintTotal),[41,23,16]);
 assert.equal(trials.waiting.run([0]).ok,false);
 assert.equal(3*footprintTotal(footprintPlans[2]),48);
 assert.match(trials.aiCenter.run([1]).lines[0],/学習と推論/);
 assert.equal(trials.shifted.run([0]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-system-footprint';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-32')?.available.includes(id)??false;
 assert.equal(visible(["guide-technology-values","guide-ewaste-policy"]),false);
 assert.equal(visible(["guide-technology-values","guide-ewaste-policy","guide-lantern-lifecycle"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideSystemFootprintTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-system-footprint";
 const expected=[
  [
   [["run"],"探す 12、知らせを送る 18、控えを保つ 3、待つ間 8、合計 41"],
   [["plan:listed","run"],"探す 4、知らせを送る 5、控えを保つ 6、待つ間 8、合計 23"],
  ],
  [
   [["run"],"想定の目盛り 23、通行止め 出発する前に旅人に届く"],
   [["plan:batch","run"],"想定の目盛り 16、通行止め 夕方に出発した旅人に届かない"],
   [["plan:urgent","run"],"想定の目盛り 16、通行止め 出発する前に旅人に届く"],
  ],
  [
   [["run"],"千件当たり 41、一日の合計 41"],
   [["plan:new","run"],"千件当たり 16、一日の合計 16"],
   [["count:three","run"],"千件当たり 16、一日の合計 48"],
  ],
  [
   [["run"],"通勤 ６目盛り減る、残り まだ見ていない"],
   [["scope:all","run"],"家と職場を暖める ７目盛り増える、この例の差 １目盛り増える"],
   [["case:order","scope:travel","run"],"店への往復 ４目盛り減る、残り まだ見ていない"],
   [["scope:all","run"],"梱包と積み直し ３目盛り増える、この例の差 １目盛り減る"],
  ],
  [
   [["run"],"計算した人 6人、できた帳面を照らした人 6人、送った知らせ 12通"],
   [["plan:duty","run"],"計算した人 1人、できた帳面を照らした人 6人、送った知らせ 7通"],
  ],
  [
   [["run"],"手元 2、遠くで最初に練習 未確認"],
   [["scope:all","run"],"遠くで最初に練習 20、遠くで答える分と冷やす分 8、合計 30"],
   [["visits:ten","run"],"遠くで最初に練習 20、遠くで答える分と冷やす分 40、合計 70"],
  ],
  [
   [["run"],"二つを数えた結果 未確認"],
   [["scope:both","run"],"遠くの工房と、長く知らせを送る負担 ９目盛り増える、二つを数えた結果 ２目盛り増える"],
   [["scope:people","run"],"遠くから相談できた旅人 ６人、町の窓口を訪ねた旅人 ４人減った、工房の新しい当番 夕方も返事をする"],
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
