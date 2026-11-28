import test from 'node:test';
import assert from 'node:assert/strict';
import {historicalPuzzleCiphers} from '../src/workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=historicalPuzzleCiphers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["B","C","A"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["元の印の種類と個数を保つ","元の印は決まった別の印へ移る","決まった置換では、同じ元の字の繰返しは残る"]);
 assert.deepEqual(trials.apply.run([trials.apply.answer].flat()).plot.rows.map(r=>r[1]),["各文字を同じ決まりでずらす場合を候補にする","順だけが変わり、元の文字と個数が保存される","文字でなく単語や句に印を割り当てる場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-party-holds-the-key-for-a-private-ferry-message"]),false);
 assert.equal(visible(["workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(historicalPuzzleCiphers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
