import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {generatedDocumentationAndProjectStyle} from '../src/workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=generatedDocumentationAndProjectStyle;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["何を返すか意味が伝わる","構文上の区切りとは別に、チームで読みやすくする","変更したら渡す値と返す答えと例外の意味に合うか読む"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["takes_seats(available: int, requested: int = 1) -> int","残席を返し、受付できないときは残席を変えない","生成できたことで仕様を満たすとは判断せず、入力と結果を照合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update"]),false);
 assert.equal(visible(["workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(generatedDocumentationAndProjectStyle).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide";
 const trials=[[[["run"],"受付2"],[["style:shared","run"],"残りの席を数える"],[["request:four","run"],"受付の後に残った席 3"]],[[["run"],"掲示と同じ"],[["rule:limited","need:four","run"],"掲示と違う"],[["posted:fresh","run"],"元の約束とは違う"],[["rule:seats","run"],"元の約束どおり"]]];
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
