import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runValleyRecoveryTrial} from '../src/valley-recovery-trial.js';

test('a successful read can pass while the failed read leaves the key borrowed',()=>{
 const {ok,lines}=runValleyRecoveryTrial([0,3]);
 assert.equal(ok,false);
 assert.match(lines[0],/読んだ数を使う.*鍵は返却済み/);
 assert.match(lines[1],/失敗を報告する.*鍵は借りたまま/);
});

test('cleanup does not replace reporting and conflicting rules do not pass',()=>{
 const {ok,lines}=runValleyRecoveryTrial([1,2]);
 assert.equal(ok,false);
 assert.match(lines[1],/読取結果を知らせずに終える.*鍵は返却済み/);
 assert.equal(runValleyRecoveryTrial([0,1,2]).ok,false);
 assert.equal(runValleyRecoveryTrial([0,2,3]).ok,false);
 assert.equal(runValleyRecoveryTrial([]).ok,false);
});

test('both paths return the key and the failed read uses no number',()=>{
 const {ok,lines}=runValleyRecoveryTrial([2,0]);
 assert.equal(ok,true);
 assert.match(lines[0],/読んだ数を使う.*後片付けで鍵を返す/);
 assert.match(lines[1],/失敗を報告する.*後片付けで鍵を返す/);
 assert.doesNotMatch(lines[1],/読んだ数を使う/);
});

test('recovery covers pre-acquisition failure, retry, stale data, unknown errors and control flow',()=>{
 const id='valley-recover-reading';
 const answers=[[1],[0,2],[0],[2],[1],[2],[1,3,0,2]];
 const wrong=[[0],[0,3],[2],[0],[0],[0],[1,0,3,2]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[0]}),true);
});
