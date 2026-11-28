import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateSocialImpactAndConsent} from '../src/workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateSocialImpactAndConsent;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["昼に仕事がある人が参加できるか","通信がない地区にも届くか","理由を集める必要と、見られる範囲"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["祭り当日の時間変更を知らせる","まだ知らせることを説明していない","申し込みの訂正や撤回の受付"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-evaluation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-inspect-a-notice-prototype-with-three-usability-heuristics"]),false);
 assert.equal(visible(["workshop-measure-energy-and-materials-across-two-repair-lifetimes"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateSocialImpactAndConsent).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
