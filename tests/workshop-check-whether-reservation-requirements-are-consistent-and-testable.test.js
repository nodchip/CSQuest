import test from 'node:test';
import assert from 'node:assert/strict';
import {checkReservationRequirementProperties} from '../src/workshop-check-whether-reservation-requirements-are-consistent-and-testable.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=checkReservationRequirementProperties;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["必要な判断と表示を確かめられる","満員の時にAと同時に守れない","条件・時間・通信なしの場合が決まっていない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["申込みを記録して、残りを１減らす","受付を変えてはいけない。次の便を必ず案内","文章でも地図でもよい。両方を表示することも許す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-whether-reservation-requirements-are-consistent-and-testable';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-requirements')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement"]),false);
 assert.equal(visible(["workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(checkReservationRequirementProperties).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
