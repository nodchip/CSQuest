import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopProgramToolsTrials} from '../src/workshop-program-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopProgramToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,[2,0,3]]);
 assert.deepEqual(trials.tools.run([0]).plot.rows.map(r=>r[2]),['20','命令バイト 2 1 2 1 3 3 4','Intを返す','glow(n: Int) → Int。灯り一組の光を数える']);
 assert.match(trials.formats.run([1]).plot.rows[3][2],/結果は 20$/);
 assert.deepEqual(trials.types.run([2]).plot.rows.map(r=>r[2]),['Intを返す','* には Int が二つ必要','未定義の名前 m']);
 assert.equal(trials.fold.run([0,2,3]).ok,false);
 assert.deepEqual(trials.fold.run([2,0,3]).plot.rows.map(r=>r.slice(1).map(cell=>Number(cell.split('値 ').at(-1)))),[[0,0],[20,20],[35,35]]);
 assert.match(trials.fold.run([2,0,3]).plot.rows[1][2],/2 1 5 4/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-program-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-grammar-trees"]),false);
 assert.equal(visible(["workshop-grammar-trees","workshop-typed-lanterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopProgramToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
