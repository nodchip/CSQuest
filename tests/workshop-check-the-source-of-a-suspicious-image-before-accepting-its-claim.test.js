import test from 'node:test';
import assert from 'node:assert/strict';
import {imageProvenanceVerification} from '../src/workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=imageProvenanceVerification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.source.run([trials.source.answer].flat()).plot.rows.map(r=>r[2]),["誰がどんな主張をしたか、元の資料と符合するか","配った人や元の記録を別の方法で調べる","日時、場所、他の目撃記録を確認"]);
 assert.deepEqual(trials.disclosure.run([trials.disclosure.answer].flat()).plot.rows.map(r=>r[2]),["現場で撮った写真と見間違えないよう示す","同意、誤解、尊厳や安全を考える","断定せず、確認した事実を先に伝える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward"]),false);
 assert.equal(visible(["workshop-offer-a-quiet-mode-without-demanding-private-health-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(imageProvenanceVerification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
