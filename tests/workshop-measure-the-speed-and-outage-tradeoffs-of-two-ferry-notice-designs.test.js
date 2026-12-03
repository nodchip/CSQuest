import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {measureFerryNoticeDesignQualityTradeoffs} from '../src/workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=measureFerryNoticeDesignQualityTradeoffs;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["代替を案内できたのは4回","代替を案内できたのは10回","代替は最新とは別と明示"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ端末と量で時間を比較し、ばらつきを見る","通信停止で誤った最新表示が出ないかを試す","旅人が代替と現在の情報を区別できるかを評価"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-data-structures-and-a-storage-index-for-a-trip-api"]),false);
 assert.equal(visible(["workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(measureFerryNoticeDesignQualityTradeoffs).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs";
 const trials=[[[["run"],"真ん中の待ち時間 10刻"],[["design:copy","run"],"一番長く待った時間 16刻"],[["design:live","state:outage","run"],"代わりの案内を渡せた回数 4 / 10回"],[["design:copy","run"],"代わりの案内を渡せた回数 10 / 10回"]],[[["run"],"便の時刻だけでは見分けられない"],[["copy:seen","run"],"今の便は分からないという案内"],[["place:desk","run"],"窓口の係に今日の便"]]];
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
