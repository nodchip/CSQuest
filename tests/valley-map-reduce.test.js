import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {farmAggregation,parallelFarmWork,runMapCombine,runMapFit,runMapIncrement,runMapScale,runMapSecondPass,runMapStages,updatedAggregation,villageSmallTotals} from '../src/valley-map-reduce.js';

test('分割した Map と Shuffle の後、同じ薬草を合計する',()=>{
 const {parts,full}=farmAggregation();
 assert.deepEqual(parts.map(group=>group.get('薄荷')),[{sum:8,count:3},{sum:12,count:1}]);
 assert.deepEqual([...full],[['薄荷',{sum:20,count:4}],['セージ',{sum:16,count:3}]]);
 assert.match(runMapCombine([0]).lines[1],/7\.33 束/);
 assert.match(runMapCombine([1]).lines[1],/約 5 束/);
 assert.match(runMapCombine([1]).lines[2],/7 枚から 4 枚/);
});

test('村と薬草の小計を先に保持して、二段目で村全体を求める',()=>{
 const {first,second}=villageSmallTotals();
 assert.deepEqual(first.get('西・薄荷'),{sum:12,count:2});
 assert.deepEqual(second.get('西'),{sum:21,count:3});
 assert.match(runMapSecondPass([0]).lines[1],/村ごとの小計は得られません/);
});

test('追加された札だけを集計し、再送分を足さない',()=>{
 const twice=updatedAggregation(0),only=updatedAggregation(1),valid=updatedAggregation(2);
 assert.deepEqual(twice.totals.get('薄荷'),{sum:30,count:6});
 assert.deepEqual(only.totals.get('薄荷'),{sum:10,count:2});
 assert.deepEqual(valid.processed.map(([id])=>id),['P8']);
 assert.deepEqual(valid.totals.get('薄荷'),{sum:27,count:5});
 assert.deepEqual(valid.totals.get('セージ'),{sum:16,count:3});
});

test('同じ集計の時間、入力量を増やすときの時間、キーの偏りを区別する',()=>{
 assert.deepEqual(parallelFarmWork(1),{mapperLoads:[7],reducerLoads:[7],ticks:14});
 assert.deepEqual(parallelFarmWork(2),{mapperLoads:[4,3],reducerLoads:[4,3],ticks:8});
 assert.deepEqual(parallelFarmWork(4,2,true),{mapperLoads:[4,3,4,3],reducerLoads:[4,3,4,3],ticks:8});
 assert.deepEqual(parallelFarmWork(4,2,false),{mapperLoads:[4,3,4,3],reducerLoads:[8,6,0,0],ticks:12});
});

test('６段階の試行と達成判定は正答を受理し、未選択は受理しない',()=>{
 const id='valley-map-reduce',steps=newEntrances[id].scenarios;
 const trials=[runMapStages,runMapCombine,runMapSecondPass,runMapIncrement,runMapScale,runMapFit];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
