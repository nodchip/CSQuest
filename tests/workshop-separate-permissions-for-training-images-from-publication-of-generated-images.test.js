import test from 'node:test';
import assert from 'node:assert/strict';
import {artworkPermissionAndWatermark} from '../src/workshop-separate-permissions-for-training-images-from-publication-of-generated-images.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=artworkPermissionAndWatermark;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.training.run([trials.training.answer].flat()).plot.rows.map(r=>r[2]),["作者からこの学習で使ってよいという文書がある","出所と利用条件が分からない","工房の契約では閲覧だけ。学習利用の合意はない"]);
 assert.deepEqual(trials.publication.run([trials.publication.answer].flat()).plot.rows.map(r=>r[2]),["入力する範囲を決める","公開前に似た作品や制作記録を確認","適用される規則と公開先を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-permissions-for-training-images-from-publication-of-generated-images';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim"]),false);
 assert.equal(visible(["workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(artworkPermissionAndWatermark).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
