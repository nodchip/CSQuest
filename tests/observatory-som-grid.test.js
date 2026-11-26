import {test} from 'node:test';
import assert from 'node:assert/strict';
import {irisPartition} from '../src/iris-learning.js';
import {runSomGridMove,runSomGridQuality,runSomGridRead,runSomGridSchedule,runSomGridWinner,somGridQuality,somGridStep,trainSomGrid} from '../src/observatory-som-grid.js';

test('the winner is based on measurement space and neighbor moves use grid spacing',()=>{
 const weights=Array.from({length:9},(_,id)=>[(id%3)/2,Math.floor(id/3)/2]);
 const trial=somGridStep(weights,[.55,.65],.5,1);
 assert.equal(trial.winner,4);
 assert.deepEqual(trial.moved[4],[.525,.575]);
 assert.ok(Math.abs(trial.influence[1]-.5*Math.exp(-.5))<1e-12);
 assert.ok(Math.abs(trial.influence[0]-.5*Math.exp(-1))<1e-12);
 const justWinner=somGridStep(weights,[.55,.65],.5,0);
 assert.deepEqual(justWinner.moved.filter((_,id)=>id!==4),weights.filter((_,id)=>id!==4));
});

test('the comparison isolates neighborhood effects and measures two different errors',()=>{
 const {train,test:heldOut}=irisPartition(),measure=([x,y])=>[x/70,y/28];
 const trained=['winner','shrinking','wide'].map(mode=>trainSomGrid(train.map(measure),mode));
 assert.deepEqual(trained[0].initial,trained[1].initial);
 assert.deepEqual(trained[1].initial,trained[2].initial);
 const quality=trained.map(({weights})=>somGridQuality(heldOut.map(measure),weights));
 assert.deepEqual(quality.map(({meanDistance,nonadjacent})=>[meanDistance.toFixed(4),nonadjacent]),[
  ['0.0844',9],['0.0410',6],['0.1784',0],
 ]);
 for(const {counts,total} of quality)assert.equal(counts.reduce((sum,count)=>sum+count,0),total);
 assert.deepEqual(quality[1].counts,[2,4,1,3,1,6,0,2,1]);
});

test('the grid stages accept only the intended choices',()=>{
 for(const [run,answer] of [[runSomGridWinner,13],[runSomGridMove,13],[runSomGridSchedule,7],[runSomGridQuality,11],[runSomGridRead,13]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
