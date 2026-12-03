import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reservationCouplingAndCohesionDependencies} from '../src/workshop-trace-dependencies-and-keep-related-reservation-work-together.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reservationCouplingAndCohesionDependencies;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["３か所で書き直しが必要","公開操作の効果が同じなら、内部を変えた倉庫だけに変更を留められる","受付や倉庫の契約を変えると影響の範囲が変わる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ受付の規則が変わると影響","使う人への伝え方が変わると影響","保存の方法が変わると影響"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-dependencies-and-keep-related-reservation-work-together';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-three-point-effort-estimates-with-a-recorded-work-log"]),false);
 assert.equal(visible(["workshop-separate-a-public-reservation-operation-from-its-storage-details"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reservationCouplingAndCohesionDependencies).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-dependencies-and-keep-related-reservation-work-together";
 const trials=[[[["run"],"影響を受ける箇所 3か所"],[["design:boundary","run"],"影響を受ける箇所 0か所"],[["change:answer","run"],"影響を受ける箇所 2か所"]],[[["run"],"旅人へ案内する係"],[["work:policy","run"],"舟の申し込みを受け付ける係"],[["work:shelf","run"],"前の控えも新しい控えも取り出せる"]]];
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
