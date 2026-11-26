import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {regressionCases} from '../src/regression.js';
import {fitLampLine,lampGradientTrace,lampRegressionError,runLampError,runLampFit,runLampGradient,runLampHoldout,runLampNeighbor,runLampTask} from '../src/observatory-lamp-regression.js';

test('the least-squares fits and error measures agree with independent arithmetic',()=>{
 assert.deepEqual(fitLampLine(regressionCases.regular.points),{slope:1,intercept:1});
 assert.deepEqual(fitLampLine(regressionCases.large.points),{slope:2.5,intercept:0});
 assert.deepEqual(fitLampLine([{x:2,y:2},{x:2,y:4}]),{slope:0,intercept:3});
 assert.deepEqual(lampRegressionError(regressionCases.large.points,{slope:2.5,intercept:0}),{mae:1.25,mse:15/8,rmse:Math.sqrt(15/8)});
 assert.match(runLampError([0,1,2]).lines[0],/平均絶対誤差 3.00、平均二乗誤差 27.00/);
 assert.match(runLampNeighbor([0,1]).lines[1],/4・8・2。平均は 4.67/);
});

test('gradient descent uses both old coordinates and large steps increase the loss',()=>{
 const points=regressionCases.regular.points,good=lampGradientTrace(points,0.1,3),large=lampGradientTrace(points,0.5,3);
 assert.deepEqual(good[1],{slope:1,intercept:0.5,loss:0.25});
 assert.ok(good.every((row,i)=>i===0||row.loss<good[i-1].loss));
 assert.ok(large.every((row,i)=>i===0||row.loss>large[i-1].loss));
 const fit=lampGradientTrace(points,0.1,300).at(-1);
 assert.ok(Math.abs(fit.slope-1)<1e-6&&Math.abs(fit.intercept-1)<1e-6);
});

test('all regression choices agree with progression and restore incomplete scenes',()=>{
 const id='observatory-lamp-regression',trials=[runLampTask,runLampFit,runLampGradient,runLampNeighbor,runLampError,runLampHoldout];
 for(const [index,run] of trials.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),index+':'+selection);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,2],[0,1,3]]},{[id]:[1]}),true);
});
