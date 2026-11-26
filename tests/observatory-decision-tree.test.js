import {test} from 'node:test';
import assert from 'node:assert/strict';
import {irisPartition} from '../src/iris-learning.js';
import {decisionPath,decisionPruneTrials,decisionRegressionTrials,decisionScore,decisionSplits,growDecisionTree,runDecisionGrow,runDecisionPrune,runDecisionRegression,runDecisionRoute,runDecisionSplits} from '../src/observatory-decision-tree.js';

test('candidate thresholds never divide equal values and use weighted Gini impurity',()=>{
 const splits=decisionSplits([[2,0,1],[2,0,0],[4,0,0],[6,0,0]],0);
 assert.deepEqual(splits.map(({threshold,lowCount,highCount})=>[threshold,lowCount,highCount]),[[3,2,2],[5,3,1]]);
 assert.equal(splits[0].gain,.125);
 assert.ok(Math.abs(splits[1].lowGini-4/9)<1e-12);
 assert.ok(Math.abs(splits[1].gain-(.375-1/3))<1e-12);
 const {train,validation}=irisPartition();
 const tree=growDecisionTree(train,2);
 assert.equal(tree.split.feature,0);
 assert.equal(tree.split.threshold,47.5);
 const {path,leaf}=decisionPath(tree,[48,14]);
 assert.deepEqual(path,[{feature:0,threshold:47.5,low:false},{feature:1,threshold:17.5,low:true}]);
 assert.equal(leaf.label,0);
 assert.equal(leaf.positives,4);
 assert.equal(decisionScore(tree,validation),19);
});

test('cost-complexity pruning finds the least-cost subtree and selects on validation',()=>{
 const {train,test}=irisPartition(),full=growDecisionTree(train,train.length);
 function enumerateLeaves(node){
  const trees=[[node]];
  if(node.split){
   for(const lower of enumerateLeaves(node.low))for(const higher of enumerateLeaves(node.high))trees.push([...lower,...higher]);
  }
  return trees;
 }
 const all=enumerateLeaves(full);
 const trials=decisionPruneTrials();
 assert.deepEqual(trials.map(({leaves,trainCorrect,validationCorrect})=>[leaves,trainCorrect,validationCorrect]),[
  [6,60,19],[6,60,19],[3,56,19],[1,30,10],
 ]);
 for(const {alpha,cost} of trials){
  const expected=Math.min(...all.map(leaves=>leaves.reduce((sum,{count,positives})=>{
   const negatives=count-positives;
   return sum+2*positives*negatives/(count*train.length)+alpha;
  },0)));
  assert.ok(Math.abs(cost-expected)<1e-12);
 }
 assert.equal(decisionScore(trials[2].tree,test),19);
});

test('regression chooses the split with the lowest weighted squared error',()=>{
 const trials=decisionRegressionTrials();
 assert.deepEqual(trials[1],{threshold:4,means:[1.5,8.5],mse:.25});
 assert.ok(trials[0].mse>7&&trials[2].mse>7);
});

test('the five decision tree stages only accept their intended card combinations',()=>{
 for(const [run,answer] of [[runDecisionSplits,7],[runDecisionRoute,5],[runDecisionGrow,11],[runDecisionPrune,13],[runDecisionRegression,13]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
