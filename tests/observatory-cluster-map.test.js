import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clusterLloyd,clusterSeedingWeights,clusterSilhouette,initialClusterCenters,irisUnlabeledGroups,runClusterMapNumber,runClusterMapRounds,runClusterMapScale,runClusterMapSpecies,runClusterMapStarts} from '../src/observatory-cluster-map.js';

const points=[[1,1],[1,3],[9,1],[9,3]];

test('Lloyd updates move centers to means and can converge to different costs',()=>{
 const leftRight=clusterLloyd(points,[points[0],points[2]]);
 const topBottom=clusterLloyd(points,[points[0],points[1]]);
 assert.deepEqual(leftRight.centers,[[1,2],[9,2]]);
 assert.deepEqual(topBottom.centers,[[5,1],[5,3]]);
 assert.deepEqual(leftRight.membership,[0,0,1,1]);
 assert.deepEqual(topBottom.membership,[0,1,0,1]);
 assert.deepEqual(leftRight.history.map(state=>state.error),[8,4]);
 assert.deepEqual(topBottom.history.map(state=>state.error),[128,64]);
 const identical=clusterLloyd([[1,1],[1,1]],[[1,1],[1,1]]);
 assert.deepEqual(identical.membership,[0,0]);
 assert.deepEqual(identical.centers,[[1,1],[1,1]]);
});

test('k-means++ uses the nearest squared distance and does not duplicate a center',()=>{
 assert.deepEqual(clusterSeedingWeights(points,[points[0]]),[0,4,64,68]);
 assert.deepEqual(clusterSeedingWeights(points,[points[0],points[2]]),[0,4,0,4]);
 const sampled=initialClusterCenters(points,4,29);
 assert.deepEqual(sampled,initialClusterCenters(points,4,29));
 assert.equal(new Set(sampled).size,4);
 assert.throws(()=>initialClusterCenters(points,5,29),/中心が足りません/);
});

test('silhouette uses mean Euclidean distance and leaves singletons with zero contribution',()=>{
 assert.equal(clusterSilhouette([[0],[1],[5]],[0,0,1]),(0.8+0.75)/3);
 assert.equal(clusterSilhouette([[0],[1]],[0,0]),null);
 const candidates=irisUnlabeledGroups();
 assert.deepEqual(candidates.map(fit=>fit.count),[2,3,4]);
 assert.deepEqual(candidates.map(fit=>fit.error.toFixed(3)),['1902.253','1086.792','752.577']);
 assert.deepEqual(candidates.map(fit=>fit.silhouette.toFixed(3)),['0.548','0.477','0.483']);
 assert.match(runClusterMapSpecies([1,2,3]).lines.join('\n'),/ヴァーシカラー 1 件、ヴァージニカ 10 件/);
});

test('every clustering stage requires its intended choices',()=>{
 for(const [run,answer] of [[runClusterMapRounds,13],[runClusterMapStarts,13],[runClusterMapScale,9],[runClusterMapNumber,13],[runClusterMapSpecies,14]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
