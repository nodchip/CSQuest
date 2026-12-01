import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mixtureEvidence,mixtureTrace,mixtureUpdate,runMixtureCompare,runMixtureExpectation,runMixtureMaximization,runMixtureModel,runMixtureRepeat} from '../src/observatory-soft-clusters.js';

const initial=[{mean:2,variance:.36,weight:.6},{mean:6,variance:5,weight:.4}];
const data=[1,1.4,1.7,2,2.3,2.6,3,4.5,5.5,7,8.5,10.5];

test('responsibility follows weighted density, with a stable log likelihood in the tails',()=>{
 const score=mixtureEvidence(3.6,initial);
 const terms=initial.map(({mean,variance,weight})=>weight*Math.exp(-((3.6-mean)**2)/(2*variance))/Math.sqrt(2*Math.PI*variance));
 const total=terms[0]+terms[1];
 assert.ok(Math.abs(score.logDensity-Math.log(total))<1e-12);
 assert.ok(Math.abs(score.responsibilities[1]-terms[1]/total)<1e-12);
 assert.ok(score.responsibilities[1]>.75);
 const far=mixtureEvidence(1e3,initial);
 assert.ok(Number.isFinite(far.logDensity));
 assert.deepEqual(far.responsibilities,[0,1]);
});

test('the update uses the new mean, preserves mixture mass and clips collapsed variances',()=>{
 const changed=mixtureUpdate(data,initial);
 assert.deepEqual(changed.map(({mean,variance,weight})=>[mean.toFixed(4),variance.toFixed(4),weight.toFixed(4)]),[
  ['1.9687','0.3962','0.5405'],['6.7518','6.1317','0.4595'],
 ]);
 assert.ok(Math.abs(changed.reduce((sum,c)=>sum+c.weight,0)-1)<1e-12);
 assert.ok(mixtureUpdate([2,2,2],initial).every(c=>c.mean===2&&c.variance===.04));
});

test('EM improves the observed likelihood but identical starts can stay indistinguishable',()=>{
 const separate=mixtureTrace(data,initial,20);
 const same=mixtureTrace(data,initial.map(()=>({mean:4,variance:2,weight:.5})),20);
 for(const trace of [separate,same]){
  assert.ok(trace.slice(1).every((row,index)=>row.logLikelihood>=trace[index].logLikelihood-1e-12));
 }
 assert.ok(separate.at(-1).logLikelihood>same.at(-1).logLikelihood+4);
 assert.deepEqual(same.at(-1).components[0],same.at(-1).components[1]);
 assert.match(runMixtureCompare([0,2,3]).lines.join('\n'),/新しい値 4。近い中心で分ける方法は組 1.*0\.0536 と 0\.9464/);
});

test('the five stages accept only the intended selections',()=>{
 for(const [run,answer] of [[runMixtureModel,11],[runMixtureExpectation,13],[runMixtureMaximization,13],[runMixtureRepeat,13],[runMixtureCompare,13]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
