import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fitPenaltyModel,penaltyErrors,runPenaltyCoefficients,runPenaltyObjective,runPenaltyScale,runPenaltyValidation} from '../src/observatory-penalty-tuning.js';

const records=[[-1,-1,6],[-1,1,8],[1,-1,12],[1,1,14]].map(([heat,wind,light])=>({features:[heat,wind],light}));

test('the half-MSE objective keeps the intercept free and L1 zeros a coefficient',()=>{
 assert.deepEqual(fitPenaltyModel(records,'l1',0),{weights:[3,1],baseline:10});
 const l1=fitPenaltyModel(records,'l1',1),l2=fitPenaltyModel(records,'l2',1);
 assert.deepEqual(l1,{weights:[2,0],baseline:10});
 assert.deepEqual(l2,{weights:[1.5,0.5],baseline:10});
 assert.deepEqual(penaltyErrors(records,l1,'l1',1),{mse:2,penalty:2,total:3});
 assert.deepEqual(penaltyErrors(records,l2,'l2',1),{mse:2.5,penalty:1.25,total:2.5});

 const shifted=records.map(({features:[heat,wind],light})=>({features:[heat+4,wind],light:light-5}));
 assert.deepEqual(fitPenaltyModel(shifted,'l1',1),{weights:[2,0],baseline:-3});
 const negative=records.map(({features,light})=>({features,light:20-light}));
 assert.deepEqual(fitPenaltyModel(negative,'l1',1),{weights:[-2,-0],baseline:10});
});

test('correlated measurements need both coefficients and changed units affect shrinkage',()=>{
 const correlated=[[-1,-2,7],[-1,0,9],[1,0,11],[1,2,13]].map(([heat,wind,light])=>({features:[heat,wind],light}));
 for(const [method,strength,expected] of [['l1',0.5,[0.5,1]],['l2',1,[0.6,0.8]]]){
  const model=fitPenaltyModel(correlated,method,strength);
  assert.ok(model.weights.every((weight,index)=>Math.abs(weight-expected[index])<1e-10));
  assert.equal(model.baseline,10);
  const optimum=penaltyErrors(correlated,model,method,strength).total;
  for(const a of [-0.1,0,0.1])for(const b of [-0.1,0,0.1]){
   const nearby={...model,weights:[model.weights[0]+a,model.weights[1]+b]};
   assert.ok(penaltyErrors(correlated,nearby,method,strength).total>=optimum-1e-12);
  }
 }
 const rescaled=records.map(({features:[heat,wind],light})=>({features:[heat,wind*10],light}));
 assert.deepEqual(fitPenaltyModel(rescaled,'l1',1),{weights:[2,0.09],baseline:10});
});

test('only the correct selection is accepted in all four stages',()=>{
 const stageAnswers=[[runPenaltyObjective,7],[runPenaltyCoefficients,13],[runPenaltyScale,7],[runPenaltyValidation,10]];
 for(const [run,answer] of stageAnswers){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(bit=>mask&(1<<bit));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
 const validation=runPenaltyValidation([1,3]).lines;
 assert.deepEqual(validation.slice(0,5).map(line=>line.match(/検証の平均二乗誤差 ([\d.]+)。$/)?.[1]),['2','0.5','0','4','0.5']);
 assert.match(validation.at(-1),/観測４件.*二乗誤差は 0\.25/);
});

test('trial results determine advancement',()=>{
 const id="observatory-penalty-tuning";
 const trials=[[[["run"],"抑える目盛り 0"],[["strength:normal","run"],"抑える目盛り 4"],[["method:l2","run"],"抑える目盛り 5"]],[[["run"],"温度の効き方 3、風の効き方 1"],[["strength:normal","run"],"温度の効き方 2、風の効き方 0"],[["method:l2","run"],"温度の効き方 1.5、風の効き方 0.5"]],[[["run"],"元の風の目盛りに戻した効き方 0"],[["records:larger","run"],"元の風の目盛りに戻した効き方 0.9"],[["records:linked","run"],"風の効き方"],[["method:l2","run"],"風の効き方"]],[[["run"],"別の日のずれ 2"],[["strength:gentle","run"],"別の日のずれ 0.5"],[["strength:normal","run"],"別の日のずれ 0"],[["strength:strong","run"],"別の日のずれ 4"],[["method:l2","strength:normal","run"],"別の日のずれ 0.5"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
