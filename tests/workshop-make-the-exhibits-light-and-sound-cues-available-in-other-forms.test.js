import test from 'node:test';
import assert from 'node:assert/strict';
import {multisensoryExhibitAccess} from '../src/workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=multisensoryExhibitAccess;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.cue.run([trials.cue.answer].flat()).plot.rows.map(r=>r[2]),["文字で「次へ行ける」。読み上げでも受け取る","方向を書いた表示。聞こえた音の意味を示す","何をしたらよいか分かる字幕や全文"]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[2]),["読み上げと焦点の順を試す","字幕が消える前に読め、後から文章も見られる","操作した参加者から聞く"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation"]),false);
 assert.equal(visible(["workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(multisensoryExhibitAccess).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
