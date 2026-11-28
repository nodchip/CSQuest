import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopShareWithTheRightTermsTrials} from '../src/workshop-share-with-the-right-terms.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopShareWithTheRightTermsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.licenses.run([trials.licenses.answer].flat()).plot.rows.map(r=>r[0]),["MIT","Apache-2.0","MPL-2.0","GPL-3.0"]);
 assert.deepEqual(trials.use.run([trials.use.answer].flat()).plot.rows.map(r=>r[0]),["手元でGPLの道具を使う","MITで許諾されたコードを改変して別の係へ渡す","GPLの対象の変更版を実行形式で渡す"]);
 assert.deepEqual(trials.notices.run([trials.notices.answer].flat()).plot.rows.map(r=>r[0]),["明文の特許許諾が必要","元のファイルを変え、異なる条件の別ファイルも同梱","第三者の名前や印も入れる"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[0]),["版と元ファイル","条件の対象","必要な文書"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-with-the-right-terms';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='plan-and-share-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-systems-three-jobs"]),false);
 assert.equal(visible(["workshop-whose-work-may-we-share"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopShareWithTheRightTermsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
