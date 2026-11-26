import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {newEntrances} from '../src/new-entrances.js';
import {runStopWaitTrials} from '../src/stop-wait-trial.js';

const [,sender,receiver]=newEntrances['tower-datagram-rules'].scenarios;

test('the learner-built sender and receiver deliver both notices once and in order',()=>{
 const trials=runStopWaitTrials(sender.answer,receiver.answer);
 assert.equal(trials.length,4);
 for(const trial of trials){
  assert.deepEqual(trial.ledger,[7,8]);
  assert.equal(trial.confirmed,2);
  assert.equal(trial.ok,true);
 }
 assert.ok(trials[1].events.includes('8番を再送'));
 assert.ok(trials[2].events.includes('7番の確認が消失'));
 assert.equal(trials[2].events.filter(event=>event==='7番を記帳').length,1);
 assert.equal(trials[2].events.filter(event=>event==='7番の確認を返信').length,2);
 assert.ok(trials[3].events.includes('7番の確認を無視'));
});

test('wrong sender rules change the simulated outcome',()=>{
 for(const selection of [[2,3],[0,2],[0,2,4]]){
  const [,lostData]=runStopWaitTrials(selection,receiver.answer);
  assert.equal(lostData.ok,false);
  assert.deepEqual(lostData.ledger,[7]);
 }
 const trials=runStopWaitTrials([0,1,3],receiver.answer);
 assert.equal(trials[0].ok,true);
 assert.equal(trials[3].confirmed,2);
 assert.equal(trials[3].ok,false);
 assert.deepEqual(trials[3].ledger,[7]);
 assert.ok(trials[3].events.includes('7番の確認を採用'));
});

test('receiver choices expose early confirmation and duplicate ledger entries',()=>{
 const [early]=runStopWaitTrials(sender.answer,[2,0,1]);
 assert.equal(early.earlyAck,true);
 assert.equal(early.confirmed,2);
 assert.equal(early.ok,false);
 assert.ok(early.events.indexOf('7番の確認を返信')<early.events.indexOf('7番を記帳'));
 const [,,duplicate]=runStopWaitTrials(sender.answer,[2,3,0]);
 assert.deepEqual(duplicate.ledger,[7,7,8]);
 assert.equal(duplicate.ok,false);
});
