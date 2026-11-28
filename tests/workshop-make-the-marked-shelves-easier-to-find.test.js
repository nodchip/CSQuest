import test from 'node:test';
import assert from 'node:assert/strict';
import {markedShelvesEasierToFind} from '../src/workshop-make-the-marked-shelves-easier-to-find.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=markedShelvesEasierToFind;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.phase.run([trials.phase.answer].flat()).plot.rows.map(r=>r[3]),["25%","25%","100%"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[5]),["58.17%","100%","58.17%"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[1]),["当たりか固定の判定で確かめる","同じ規則を使って何回かけたか","判定の準備、実行、やり直しにかかる時間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-the-marked-shelves-easier-to-find';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-the-rhythm-in-the-fourier-mirrors"]),false);
 assert.equal(visible(["workshop-build-a-period-trial-for-the-boxes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(markedShelvesEasierToFind).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
