import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {comparisonForCurve,curveSampleSeries,explainCurveError,runCurveBias,runCurveFit,runCurveManage,runCurveSamples} from '../src/observatory-learning-curves.js';

test('the nearest rule fits all noisy training values and loses to the line on new measurements',()=>{
 const models=comparisonForCurve();
 assert.deepEqual(models.map(row=>row.key),['constant','line','nearest']);
 assert.equal(models[0].validation,5.0625);
 assert.equal(models[2].train,0);
 assert.equal(models[2].validation,0.25);
 assert.ok(models[1].train>models[2].train&&models[1].validation<models[2].validation);
});

test('bias squared, variance and independent measurement noise add to the enumerated MSE',()=>{
 const models=explainCurveError();
 assert.deepEqual(models.map(row=>row.biasSquared),[1,0,0]);
 assert.deepEqual(models.map(row=>Math.round(row.variance*10000)),[625,900,10000]);
 for(const row of models)assert.ok(Math.abs(row.expected-row.biasSquared-row.variance-row.measurementVariance)<1e-12);
 const small=curveSampleSeries('nearest');
 assert.deepEqual(small.map(row=>row.validation),[0.75,0.75,0.95,0.95,0.95]);
 assert.equal(curveSampleSeries('nearest','back')[1].validation,0.85);
 assert.ok(small.every(row=>row.training===1));
});

test('contrast, decomposition, sample and response choices all match the saved quest',()=>{
 const id='observatory-learning-curves',runners=[runCurveFit,runCurveBias,runCurveSamples,runCurveManage];
 for(const [index,run] of runners.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(let mask=0;mask<2**choices.length;mask++){
   const selection=choices.filter(i=>mask&(1<<i));
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),index+':'+selection);
  }
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,2,3],[0,1,3]]},{[id]:[1]}),true);
});
