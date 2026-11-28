import test from 'node:test';
import assert from 'node:assert/strict';
import {planParticipatoryGateControlResearch} from '../src/workshop-plan-user-research-and-co-design-a-gate-grip.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=planParticipatoryGateControlResearch;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["いつどこから来て、何を持ち、どう戸を開けるか","本人が希望する方法、時間、補助する人や道具","試す前に了解を得て、確認する作業と記録の範囲を一緒に決める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["大きい押し面と文字を使い、多くの人が同じ戸を使えるように工夫","本人の使える操作に合わせ、押し面、外部スイッチ、入力の速さを選ぶ","利用者の多様な経験と個別事情を、計画から試作・評価まで含める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-user-research-and-co-design-a-gate-grip';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accessibility')?.available.includes(id)??false;
 assert.equal(visible(["workshop-question-assumptions-about-who-needs-an-accessible-gate"]),false);
 assert.equal(visible(["workshop-compare-rights-settings-and-participation-across-villages"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(planParticipatoryGateControlResearch).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
