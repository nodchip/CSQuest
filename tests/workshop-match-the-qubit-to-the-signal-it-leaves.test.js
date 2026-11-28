import test from 'node:test';
import assert from 'node:assert/strict';
import {qubitSignalItLeaves} from '../src/workshop-match-the-qubit-to-the-signal-it-leaves.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=qubitSignalItLeaves;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.media.run([trials.media.answer].flat()).plot.rows.map(r=>r[2]),["低温でマイクロ波のパルス","レーザーやマイクロ波","レーザー","電気的な制御や磁気的な駆動","偏光を変える光学部品"]);
 assert.deepEqual(trials.read.run([trials.read.answer].flat()).plot.rows.map(r=>r[2]),["信号の変化を分類する","原子を失った場合を区別する方式もある","電荷の信号を読む","届かない場合と区別する"]);
 assert.deepEqual(trials.errors.run([trials.errors.answer].flat()).plot.rows.map(r=>r[3]),["10%","15%","検出数を併記"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-the-qubit-to-the-signal-it-leaves';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-period-trial-for-the-boxes"]),false);
 assert.equal(visible(["workshop-make-the-marked-shelves-easier-to-find"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(qubitSignalItLeaves).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
