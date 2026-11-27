import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenGraphTrials,gardenPathSearch,gardenTreeOrderPrompt} from '../src/garden-path-graphs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';

test('有向閉路と孤立点のある同じ地図で探索順と発見経路を比べる',()=>{
 assert.deepEqual(gardenPathSearch('breadth'),{visits:['A','B','C','D','E'],path:['A','C','E']});
 assert.deepEqual(gardenPathSearch('depth'),{visits:['A','B','D','E','C'],path:['A','B','D','E']});
 assert.throws(()=>gardenPathSearch('other'),RangeError);
 assert.equal(gardenGraphTrials.breadth.run([0,1,2,3,4,5]).ok,false);
 assert.equal(gardenGraphTrials.depth.run([0,1,2,3,4]).ok,false);
});

test('木の走査、証明の順と二歩の数え方を確認する',()=>{
 assert.equal(gardenTreeOrderPrompt,'D → E → B → F → C → A、A → B → D → E → C → F、D → B → E → A → C → F');
 assert.equal(gardenGraphTrials.trees.run([2,0,1]).ok,true);
 assert.equal(gardenGraphTrials.proof.run([1,0,3]).ok,false);
 assert.equal(gardenGraphTrials.proof.run([1,3,0]).ok,true);
 assert.deepEqual(gardenGraphTrials.counting.run([2]).plot.rows,[['B','A、D、E'],['C','A、F']]);
});

test('新しい分類でグラフの八場面をすべて検査する',()=>{
 const id='garden-path-graphs';
 assert.equal(newEntrances[id].region,'garden');
 const scenarios=newEntrances[id].scenarios;
 assert.equal(scenarios.length,8);
 Object.values(gardenGraphTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  assert.equal(checkNewEntrance(id,i,answer),true);
  const wrong=answer.length===1?[(answer[0]+1)%trial.choices.length]:[...answer].reverse();
  assert.equal(trial.run(wrong).ok,false);
  assert.equal(checkNewEntrance(id,i,wrong),false);
 });
});
