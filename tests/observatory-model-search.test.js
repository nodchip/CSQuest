import {test} from 'node:test';
import assert from 'node:assert/strict';
import {irisCrossPartition} from '../src/iris-cross-validation.js';
import {compareSearchGroups,drawSearchConfigs,evaluateSearchConfig,runSearchFolds,runSearchGrid,runSearchGroups,runSearchRandom,runSearchRefit,searchConfigs,testSearchConfig} from '../src/observatory-model-search.js';

test('every training and validation fold is balanced and the test is permanently separate',()=>{
 const folds=[0,1,2,3].map(irisCrossPartition);
 const testRows=new Set(folds[0].test);
 const seen=new Set();
 for(const {train,validation,test} of folds){
  assert.equal(train.length,60);
  assert.equal(train.filter(row=>row[2]===1).length,30);
  assert.equal(validation.filter(row=>row[2]===1).length,10);
  assert.ok(test.every(row=>testRows.has(row)));
  for(const row of validation){
   assert.ok(!seen.has(row)&&!testRows.has(row)&&!train.includes(row));
   seen.add(row);
  }
  assert.ok(train.every(row=>!testRows.has(row)));
 }
 assert.equal(testRows.size,20);
 assert.equal(seen.size,80);
});

test('grid and random search select from different candidate sets and refit before testing',()=>{
 const scores=searchConfigs.map(evaluateSearchConfig);
 assert.deepEqual(scores.map(row=>row.correct),[76,75,76,75,75,77,73,75,76,74]);
 const winner=scores[5];
 assert.deepEqual(winner.config,{method:3,neighbors:1});
 assert.deepEqual(winner.results.map(row=>row.correct),[20,18,20,19]);
 assert.deepEqual(testSearchConfig(winner.config),{correct:19,total:20});
 const twoDraws=[3,29].map(drawSearchConfigs);
 assert.deepEqual(twoDraws[0],drawSearchConfigs(3));
 assert.equal(new Set(twoDraws[0]).size,4);
 assert.equal(new Set(twoDraws[1]).size,4);
 assert.ok(twoDraws[0].includes(winner.config));
 assert.ok(!twoDraws[1].includes(winner.config));
});

test('applying one-nearest-neighbor to duplicate readings hides failure on new crystals',()=>{
 assert.deepEqual(compareSearchGroups(),{byReading:[4,4],byCrystal:[0,0,0,0],total:8});
});

test('all five stages only accept the intended combinations',()=>{
 for(const [run,answer] of [[runSearchFolds,7],[runSearchGrid,11],[runSearchRandom,13],[runSearchRefit,6],[runSearchGroups,11]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
