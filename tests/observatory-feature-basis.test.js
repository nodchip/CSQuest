import {test} from 'node:test';
import assert from 'node:assert/strict';
import {basisLabelCompletions,compareCurveBasis,compareProductBasis,runBasisAssumptions,runBasisCurve,runBasisProduct,runBasisShapes,runBasisSquare} from '../src/observatory-feature-basis.js';

test('the quadratic column changes the fitted function and the interpolated predictions',()=>{
 const [line,curve]=compareCurveBasis();
 assert.deepEqual(line,{weights:[1],baseline:16,train:11.2,validation:4.25,predictions:[14.5,16.5,17.5]});
 assert.deepEqual(curve,{weights:[1,2],baseline:12,train:0,validation:0,predictions:[15,13,18]});
});

test('the product learns a conditional slope rather than a second copy of a main effect',()=>{
 const [line,mixed]=compareProductBasis();
 assert.deepEqual(line,{weights:[2,3],baseline:10,train:16,validation:2.5,predictions:[9.5,13.5]});
 assert.deepEqual(mixed,{weights:[2,3,4],baseline:10,train:0,validation:0,predictions:[8.5,15.5]});
});

test('all four label completions cover the hit counts for each predictor symmetrically',()=>{
 const rows=basisLabelCompletions();
 assert.deepEqual(rows.map(row=>row.guess),[[0,0],[0,1],[1,0],[1,1]]);
 for(const row of rows)assert.deepEqual([...row.correct].sort((a,b)=>a-b),[0,1,1,2]);
 assert.match(runBasisAssumptions([0,1,3]).lines.join('\n'),/平均は 1\.75 \/ 2 件、予測 11 は 0\.25/);
});

test('the hand-crafted and numeric feature stages require exactly the intended choices',()=>{
 for(const [run,answer] of [[runBasisShapes,13],[runBasisSquare,14],[runBasisCurve,13],[runBasisProduct,11],[runBasisAssumptions,11]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
 assert.match(runBasisSquare([1,2,3]).lines.join('\n'),/3\/4 件.*4\/4 件/);
 assert.match(runBasisShapes([0,2,3]).lines.join('\n'),/札 D。塗ったマスは 2 個。囲む長方形は 幅2・高さ2/);
});
