import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
 compareForgeBlocks,deliveryTimes,forgeLatencyTrials,hierarchyAnswer,meanMemoryTime,orderForgeHierarchy,
} from '../src/forge-memory-latencies.js';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';

const id='forge-memory-latencies';
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' ≠ '+expected);

test('往復の伝搬と送出を数え、ディスク・主記憶との逆転を検査する',()=>{
 const idle=deliveryTimes(),busy=deliveryTimes({queue:4}),wide=deliveryTimes({linkGbps:2});
 close(idle.propagation,1.5);
 close(idle.serialization,.2);
 close(idle.network,3.5);
 close(busy.network,7.5);
 close(wide.serialization,.1);
 close(wide.propagation,idle.propagation);
 close(wide.network,3.3);
 close(idle.disk,7);
 close(idle.memory,.00005);
 assert.ok(idle.network<idle.disk&&busy.network>busy.disk);
 assert.match(forgeLatencyTrials.signal.run([1]).lines[0],/10.01 ns/);
});

test('同じ容量でまとめて運ぶ場合、隣を読む場合と飛ばし読みで効果が逆になる',()=>{
 const cases=[
  ['sequential',1,4,4,28],['sequential',2,6,2,18],['stride',1,4,4,28],['stride',2,0,8,48],
 ];
 for(const [pattern,size,hits,misses,time] of cases){
  const result=compareForgeBlocks(pattern,size);
  assert.deepEqual([result.hits,result.misses,result.time],[hits,misses,time]);
 }
 assert.deepEqual(compareForgeBlocks('sequential',2).trace.slice(0,4),
  ['0 ミス','1 命中','2 ミス','3 命中']);
});

test('容量・ミス・確認時間の妥協と、各段を通過する場合の平均を比べる',()=>{
 close(meanMemoryTime(2,.35,24),10.4);
 close(meanMemoryTime(4,.10,24),6.4);
 close(meanMemoryTime(8,.02,24),8.48);
 close(meanMemoryTime(1,.20,meanMemoryTime(5,.30,50)),5);
 assert.match(forgeLatencyTrials.twolevels.run([1]).lines[2],/6%/);
 assert.match(forgeLatencyTrials.cells.run([1]).lines[0],/費用は 28、手元の読取りは 1 刻/);
 assert.match(forgeLatencyTrials.cells.run([2]).lines[0],/費用は 16、手元の読取りは 4 刻/);
});

test('8段階の条件と実行結果が一致し、順序違いでも通過しない',()=>{
 const {signal,routes,link,cells,locality,mean,twolevels}=forgeLatencyTrials;
 const runs=[signal.run,routes.run,link.run,orderForgeHierarchy,cells.run,locality.run,mean.run,twolevels.run];
 assert.equal(newEntrances[id].scenarios.length,8);
 for(const [index,run] of runs.entries()){
  const stage=newEntrances[id].scenarios[index];
  assert.ok(replayWorkshopExperiment("forge-memory-latencies",index,[]));
  for(const selection of [[],[0],[1],[2],[99],stage.answer,[...stage.answer,99],stage.answer.slice(0,-1)]){
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 assert.equal(orderForgeHierarchy(hierarchyAnswer.toReversed()).ok,false);
});

test('遅延を調べる依頼は本編終了後に記憶の箱の依頼から開く',()=>{
 const available=(completed,endgame)=>forgeStationQuestGroups('forge',completed,endgame)
  .find(group=>group.id==='cpu').available.includes(id);
 assert.equal(available([],true),false);
 assert.equal(available(['forge-memory-layout'],false),false);
 assert.equal(available(['forge-memory-layout'],true),true);
 assert.equal(available([id],false),true);
});
