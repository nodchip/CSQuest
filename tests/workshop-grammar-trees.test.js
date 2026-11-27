import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGrammarTreesTrials} from '../src/workshop-grammar-trees.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGrammarTreesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1,2]);
 assert.deepEqual(trials.ambiguity.run([1]).plot.rows.map(r=>r[2]),['3','7','14','20']);
 assert.deepEqual(trials.derivations.run([2]).plot.rows.slice(0,2).map(r=>r[2]),['8 - 3 - 2','8 - 3 - 2']);
 assert.match(trials.grammar.run([0]).plot.rows[0][0],/^<式> ::=/);
 assert.equal(trials.trees.run([1]).plot.rows[1][1],'-(-(8, 3), 2)');
 assert.deepEqual(trials.semantics.run([2]).plot.rows.map(([,root,type,value])=>[root,type,value]),[
  ['拒否。右の項がない','進まない','実行しない'],
  ['減算の木','拒否。演算に真偽値を渡せない','実行しない'],
  ['除算の木','受理。両辺は整数','ゼロで割るため評価エラー'],
  ['減算の木','受理。両辺は整数','3'],
 ]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-grammar-trees';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reading-spell-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["workshop-debug-repair"]),false);
 assert.equal(visible(["workshop-token-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopGrammarTreesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
