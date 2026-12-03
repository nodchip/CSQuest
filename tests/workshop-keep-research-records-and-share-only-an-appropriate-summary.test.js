import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateResearchRecordsAndSharing} from '../src/workshop-keep-research-records-and-share-only-an-appropriate-summary.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateResearchRecordsAndSharing;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["調査担当が限定期間使う","訂正・撤回などに対応する担当のみ","個人が分からないようにした結果のみを共有"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["人数が一人のセルがある","その場にいた人には発言者が分かるかもしれない","他の公表資料と組み合わせたときの識別可能性も考える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-research-records-and-share-only-an-appropriate-summary';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes"]),false);
 assert.equal(visible(["workshop-choose-tests-for-paired-independent-and-small-count-research"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateResearchRecordsAndSharing).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-research-records-and-share-only-an-appropriate-summary";
 const trials=[[[["run"],"今の範囲で扱える"],[["recipient:hall","run"],"担当の引き出しに戻す"],[["document:links","run"],"旅人の印と本人を結ぶ控え"],[["document:group","run"],"個々の旅人と結ぶ欄はつけていない"]],[[["run"],"一人だけのまとまり 1"],[["scope:broad","run"],"全体 5／6"],[["scope:small","run"],"尾根・水辺 3／4"]]];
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
