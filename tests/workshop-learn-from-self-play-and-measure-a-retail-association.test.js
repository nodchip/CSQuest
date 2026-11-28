import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopGamesAndMining} from '../src/workshop-learn-from-self-play-and-measure-a-retail-association.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopGamesAndMining;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.selfplay.run([trials.selfplay.answer].flat()).plot.rows.map(r=>r[2]),["終局の結果と途中の探索","有望な手と局面の評価"]);
 assert.deepEqual(trials.baskets.run([trials.baskets.answer].flat()).plot.rows.map(r=>r[4]),["49","2"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["Aを含むのは４件、両方は２件","多くの取引では両方出ない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-learn-from-self-play-and-measure-a-retail-association';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-educational-knowledge-tracing-with-real-visual-classification"]),false);
 assert.equal(visible(["workshop-learn-from-language-tags-and-marked-rover-terrain-with-care"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopGamesAndMining).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
