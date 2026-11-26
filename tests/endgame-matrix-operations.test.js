import assert from 'node:assert/strict';
import test from 'node:test';
import {matrixOperationCases,matrixOperationResult,matrixShape,replayMatrixOperations} from '../src/endgame-matrix-operations.js';

const expected=[
  [[3,1,3],[-2,2,0]],null,[[-2,-4,0],[0,-2,2]],[[1,0],[2,1],[0,-1]],
  [[1,2],[-1,0]],[[1,2,0],[0,1,-1],[1,3,-1]],null,
];
const answers=expected.flatMap(result=>[`shape:${matrixShape(result)}`,...(result?.flat().map(value=>`cell:${value}`)??[])]);

test('computes addition, negative scaling, transpose and ordered products of rectangular matrices',()=>{
  assert.deepEqual(matrixOperationCases.map(matrixOperationResult),expected);
  assert.deepEqual(expected.map(matrixShape),['2x3','none','2x3','3x2','2x2','3x3','none']);
});

test('requires the shape, then every cell, and rejects invalid saved actions',()=>{
  assert.deepEqual(replayMatrixOperations([]),{scene:0,cell:null,done:false});
  assert.deepEqual(replayMatrixOperations(answers.slice(0,3)),{scene:0,cell:2,done:false});
  assert.deepEqual(replayMatrixOperations(answers.slice(0,8)),{scene:2,cell:null,done:false});
  for(const invalid of [null,['cell:3'],['shape:2x2'],['shape:2x3','cell:4'],[...answers,'shape:none']]){
    assert.equal(replayMatrixOperations(invalid),null);
  }
  assert.deepEqual(replayMatrixOperations(answers),{scene:7,cell:null,done:true});
});
