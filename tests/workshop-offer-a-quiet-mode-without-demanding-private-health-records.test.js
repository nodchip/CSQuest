import test from 'node:test';
import assert from 'node:assert/strict';
import {personalPreferencesPrivacy} from '../src/workshop-offer-a-quiet-mode-without-demanding-private-health-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=personalPreferencesPrivacy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.minimize.run([trials.minimize.answer].flat()).plot.rows.map(r=>r[2]),["病名や服薬の記録","医師から聞いたことや家族の情報","当日しか使わない入力の履歴"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[2]),["名前がなくても、少人数だと行動と結び付く","件数が少ない区分は公開範囲を考える","担当と手順、保管期間を明示する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-offer-a-quiet-mode-without-demanding-private-health-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-decide-whether-face-recognition-is-justified-at-a-museum-door"]),false);
 assert.equal(visible(["workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(personalPreferencesPrivacy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
