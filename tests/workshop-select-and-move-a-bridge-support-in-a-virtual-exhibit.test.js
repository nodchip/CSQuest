import test from 'node:test';
import assert from 'node:assert/strict';
import {bridgeExhibitInteraction} from '../src/workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bridgeExhibitInteraction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.transform.run([trials.transform.answer].flat()).plot.rows.map(r=>r[2]),["上の高さは同じ","向きは同じ","右の位置とは別","中心の位置はそのまま"]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[2]),["同じ光線が先に当たる","手前の台に重なっている","直接つかむ場合の制約"]);
 assert.deepEqual(trials.testApp.run([trials.testApp.answer].flat()).plot.rows.map(r=>r[2]),["別の手順と誤操作で試す","図と状態の文字を比べる","キーボードの順番を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork"]),false);
 assert.equal(visible(["workshop-agree-on-a-shared-model-when-two-visitors-act-at-once"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(bridgeExhibitInteraction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
