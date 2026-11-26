import {test} from 'node:test';
import assert from 'node:assert/strict';
import {irisCalibrationResult} from '../src/iris-calibration.js';
import {rankingAtThreshold,rankingCurve,runRankingCalibration,runRankingFit,runRankingOdds,runRankingRoc,runRankingThresholds,runRankingTrain} from '../src/observatory-probability-ranking.js';

test('raising the threshold can reduce false positives without altering probabilities',()=>{
 const {rows}=irisCalibrationResult('test',1);
 assert.deepEqual(rankingAtThreshold(rows,0.2),{tp:10,fp:2,tn:8,fn:0,tpr:1,fpr:0.2});
 assert.deepEqual(rankingAtThreshold(rows,0.5),{tp:10,fp:1,tn:9,fn:0,tpr:1,fpr:0.1});
 assert.deepEqual(rankingAtThreshold(rows,0.8),{tp:10,fp:0,tn:10,fn:0,tpr:1,fpr:0});
});

test('ROC groups ties, gives half credit for a tied pair and handles missing classes',()=>{
 const scores=[{p:.9,label:1},{p:.5,label:0},{p:.5,label:1},{p:.1,label:0}];
 const example=rankingCurve(scores);
 assert.deepEqual(example.points.map(({threshold,fpr,tpr})=>[threshold,fpr,tpr]),[
  [Infinity,0,0],[.9,0,.5],[.5,.5,1],[.1,1,1],
 ]);
 assert.equal(example.auc,.875);
 assert.equal(rankingCurve(scores.map(row=>({...row,p:1-row.p}))).auc,.125);
 assert.equal(rankingCurve(scores.map(row=>({...row,p:.5}))).auc,.5);
 assert.throws(()=>rankingCurve([scores[0]]),/陽性と陰性/);
 const curves=[.5,1,2].map(divisor=>rankingCurve(irisCalibrationResult('test',divisor).rows));
 assert.deepEqual(curves.map(curve=>curve.auc),[1,1,1]);
 assert.deepEqual(curves[0].points.map(p=>[p.fpr,p.tpr]),curves[2].points.map(p=>[p.fpr,p.tpr]));
});

test('the toy training run reports the actual loss and requires the correct update order',()=>{
 assert.equal(runRankingTrain([1,3,2,0]).ok,true);
 assert.equal(runRankingTrain([1,2,3,0]).ok,false);
 assert.match(runRankingTrain([1,3,2,0]).lines.join('\n'),/-0\.250.*\n0回更新後。係数 0\.000.*損失 0\.693/);
 assert.match(runRankingFit([1]).lines.join('\n'),/更新 100 回。検証の対数損失 0\.176/);
});

test('all unordered stages only accept the right choices',()=>{
 for(const [run,answer] of [[runRankingOdds,13],[runRankingFit,2],[runRankingThresholds,10],[runRankingRoc,13],[runRankingCalibration,5]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
 assert.match(runRankingCalibration([0,2]).lines.join('\n'),/AUC 1\.000.*平均二乗誤差 0\.027/);
});
