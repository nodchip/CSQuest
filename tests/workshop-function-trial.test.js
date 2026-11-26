import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runWorkshopFunction,workshopFunctionTrials} from '../src/workshop-function-trial.js';

test('three useful cards return the shortage for any of the bounded example inputs',()=>{
 for(let needed=0;needed<=8;needed++){
  for(let stock=0;stock<=8;stock++){
   assert.equal(runWorkshopFunction([1,0,2],needed,stock),Math.max(0,needed-stock));
  }
 }
 assert.deepEqual(workshopFunctionTrials([1,0,2]).map(trial=>trial.result),[4,0,0]);
 assert.deepEqual(workshopFunctionTrials([3,0,2]).map(trial=>trial.result),[0,4,0]);
 assert.deepEqual(workshopFunctionTrials([1,2,0]).map(trial=>trial.result),[4,-4,0]);
 assert.deepEqual(workshopFunctionTrials([0,1,2]).map(trial=>trial.result),[null,null,null]);
 assert.deepEqual(workshopFunctionTrials([1,0]).map(trial=>trial.result),[null,null,null]);
});

test('the function lesson distinguishes parameter order, scope and instance state',()=>{
 const id='workshop-functions',answers=[[0,2,3],[1,0,2],[1],[2],[0],[1],[2],[0]];
 const wrong=[[0,1,3],[0,1,2],[0],[1],[1],[0],[0],[2]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[3,0,2]}),true);
 assert.equal(validNewEntranceDrafts({[id]:wrong.slice(0,2)},{}),false);
});
