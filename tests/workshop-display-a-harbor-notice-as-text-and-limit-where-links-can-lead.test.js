import test from 'node:test';
import assert from 'node:assert/strict';
import {renderHarborNoticeSafely} from '../src/workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=renderHarborNoticeSafely;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["書いたとおりの文字として見せる","工房が決めた文書の構造を使う","送った直後の表示、保存後の再表示、画面内で組み立てる表示を確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["文字のまま出す","札から通り方と届け先を読み、許可した方法で、許可した受付に行くものだけを使う","必要な構造は工房の決めた部品だけを使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-classify-three-code-review-findings-by-their-defensive-fix"]),false);
 assert.equal(visible(["workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(renderHarborNoticeSafely).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
