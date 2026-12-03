import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {RecommenderPrivacyCases} from '../src/workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=RecommenderPrivacyCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.source.run([trials.source.answer].flat()).plot.rows.map(r=>r[1]),["610人、100,836件","少なくとも20本ずつ評価済み","置き換えた識別子のみ。人口統計なし"]);
 assert.deepEqual(trials.privacy.run([trials.privacy.answer].flat()).plot.rows.map(r=>r[1]),["細かな履歴に個人の手掛かりが残るか","一人の特徴が強く表れないか"]);
 assert.deepEqual(trials.report.run([trials.report.answer].flat()).plot.rows.map(r=>r[1]),["どの条件で予測を評価したか","人ごとの過去の行動"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-learn-from-language-tags-and-marked-rover-terrain-with-care"]),false);
 assert.equal(visible(["workshop-learn-from-self-play-and-measure-a-retail-association"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(RecommenderPrivacyCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind";
 const trials=[[[["run"],"同じ人の印のついた感想がたどれる"],[["use:report","run"],"個別の感想を出さず全体を報告できる"],[["use:represent","run"],"祭りに来ない人の好みは記録がない"]],[[["run"],"参加者はそれぞれ20枚以上評価している"],[["visitor:new","run"],"初めての人の記録を代表していない"],[["visitor:identity","run"],"住んでいる村などは載っていない"]],[[["run"],"札の印からそのまま見える"],[["scope:small","run"],"一人の演目は感想が絞れる"],[["scope:wide","run"],"人数の足りない演目は詳しく出さない"]]];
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
