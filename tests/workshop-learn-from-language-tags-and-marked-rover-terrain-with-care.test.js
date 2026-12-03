import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLanguageAndRoverML} from '../src/workshop-learn-from-language-tags-and-marked-rover-terrain-with-care.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLanguageAndRoverML;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.language.run([trials.language.answer].flat()).plot.rows.map(r=>r[2]),["語ごとの品詞","語ごとの品詞"]);
 assert.deepEqual(trials.terrain.run([trials.terrain.answer].flat()).plot.rows.map(r=>r[2]),["人が印を付けた地形の区画","試験用に保った地形の印"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["前後の文と人が付けた注釈","別の観測、乗り越えられるかの判断"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-learn-from-language-tags-and-marked-rover-terrain-with-care';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-evaluation-for-support-allocation-and-cost-forecasting"]),false);
 assert.equal(visible(["workshop-compare-educational-knowledge-tracing-with-real-visual-classification"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLanguageAndRoverML).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-learn-from-language-tags-and-marked-rover-terrain-with-care";
 const trials=[[[["run"],"ことばの印 ものの名"],[["pick:second","run"],"ことばの印 添えることば"],[["note:verb","pick:final","run"],"札のことば 渡る"]],[[["run"],"道具が見分けた地面 砂"],[["place:rock","run"],"道具が見分けた地面 石が多い"],[["shade:dark","run"],"影のない見取り図も取り直す"]],[[["run"],"練習したものに付けられた印"],[["scope:later","run"],"初めて見るものにも印を付けられるか"],[["scope:field","run"],"荷車を止められるか"]]];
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
