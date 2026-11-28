import test from 'node:test';
import assert from 'node:assert/strict';
import {balancedTreesAndHeapOrder} from '../src/workshop-choose-what-a-balanced-tree-must-keep-true.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=balancedTreesAndHeapOrder;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.avl.run([trials.avl.answer].flat()).plot.rows.map(r=>r[1]),["30→左20→左10","30の左の方が2段深い","根20、左10、右30"]);
 assert.deepEqual(trials.colors.run([trials.colors.answer].flat()).plot.rows.map(r=>r[1]),["赤い節の子に赤を置かない","同じ節から下端へのすべての道で、黒い節の数が同じ","根を黒、両方の子を赤にできる"]);
 assert.deepEqual(trials.heap.run([trials.heap.answer].flat()).plot.rows.map(r=>r[2]),["どちらも親以上","どちらも親以上","どちらも親以上"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-what-a-balanced-tree-must-keep-true';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-same-routes-from-a-list-and-a-grid"]),false);
 assert.equal(visible(["workshop-choose-the-branch-and-replace-a-tree-root"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(balancedTreesAndHeapOrder).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
