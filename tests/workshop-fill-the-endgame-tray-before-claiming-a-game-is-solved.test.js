import test from 'node:test';
import assert from 'node:assert/strict';
import {stoneGameTablebaseCases} from '../src/workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=stoneGameTablebaseCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0,2]);
 assert.deepEqual(trials.endgame.run([trials.endgame.answer].flat()).plot.rows.map(r=>r[2]),["なし",1,2,"なし",1,2,"なし"]);
 assert.deepEqual(trials.book.run([trials.book.answer].flat()).plot.rows.map(r=>r[1]),["同じ局面があれば、事前に調べた手を候補にする","小さな各状態から、規則通り進めれば勝敗が分かる","最初の勝敗と、その結果を実現する戦略が分かる場合がある"]);
 assert.deepEqual(trials.solved.run([trials.solved.answer].flat()).plot.rows.map(r=>r[1]),["両者が最善を選ぶときの勝ち、負け、または引き分け","その結果を達成する行動を相手の手ごとに選べる","各状態から最善に行動するための値や手を持つ"]);
 assert.deepEqual(trials.procedures.run([trials.procedures.answer].flat()).plot.rows.map(r=>r[2]),["相手と自分で最小・最大を変え、打ち切りなら評価値を使う","見積もりのよいものを幅の分だけ残す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-search-again-when-the-small-workbench-fills"]),false);
 assert.equal(visible(["workshop-prune-the-reply-that-cannot-change-the-game-choice"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(stoneGameTablebaseCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
