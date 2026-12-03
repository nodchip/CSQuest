import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {correlateStock,hostBinding,rowsForOrder,sumOrderRows,embeddedOrder,runEmbeddedQuery,runHostBind,runHostCorrelation,runHostFlow,runHostLoop} from '../src/valley-program-query.js';

test('位置引数の順序・空の結果・値の個数を区別する',()=>{
 assert.deepEqual(hostBinding(1,'A',2),{args:['A',2],rows:[['S1',5],['S2',2]]});
 assert.deepEqual(hostBinding(1,'B',2).rows,[['S3',3]]);
 assert.deepEqual(hostBinding(1,'A',6).rows,[]);
 assert.deepEqual(hostBinding(0,'A',2).rows,[]);
 assert.equal(hostBinding(2,'A',2).rows,null);
});

test('全行の束数を足し、０行では初期値を返す',()=>{
 const rows=rowsForOrder('A',2);
 assert.deepEqual([0,1,2].map(mode=>sumOrderRows(rows,mode).total),[5,7,2]);
 assert.deepEqual(sumOrderRows(rowsForOrder('A',6),1),{taken:[],total:0});
 assert.equal(runHostFlow([0,1,3,2]).ok,false);
 assert.match(runHostFlow([0,1,2,3]).lines[1],/エラー.+閉じます/);
});

test('埋め込み SQL は２つの変数を取り、固定値の宣言と区別する',()=>{
 assert.deepEqual([0,1,2].map(index=>embeddedOrder(index,'A',4)),[[],[['S1',5]],[['S1',5],['S2',2]]]);
 assert.equal(runEmbeddedQuery([0]).ok,false);
});

test('相関の有無は同じ出力になる場合も文の参照から判定する',()=>{
 assert.deepEqual([0,1,2].map(index=>correlateStock(index).rows),[[['A'],['B']],[['A']],[['A']]]);
 assert.deepEqual([0,1,2].map(index=>correlateStock(index,true).rows),[[],[],[]]);
 assert.equal(runHostCorrelation([2],1).ok,false);
 assert.equal(runHostCorrelation([1],2).ok,false);
});

test('６段階の札と試行は正答を受理し、未選択は受理しない',()=>{
 const id='valley-program-query',steps=newEntrances[id].scenarios;
 const trials=[runHostBind,runHostLoop,runHostFlow,runEmbeddedQuery,choice=>runHostCorrelation(choice,1),choice=>runHostCorrelation(choice,2)];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});

test('trial results determine advancement',()=>{
 const id="valley-program-query";
 const trials=[[[["run"],"当てはまる札はない"],[["order:matched","run"],"S1の札 5束、S2の札 2束"],[["town:B","run"],"S3の札 3束"],[["town:A","limit:six","run"],"当てはまる札はない"],[["order:short","run"],"帳面を調べられない"]],[[["run"],"数えた結果 5"],[["read:count","run"],"数えた結果 2"],[["read:sum","run"],"数えた結果 7"],[["order:empty","run"],"数えた結果 0"]],[[["run"],"先に閉じたので札を頼めなかった"],[["when:done","run"],"最後の札まで数えた"],[["work:failed","run"],"閉めずに残ってしまった"],[["when:always","run"],"受け口は閉じた"],[["work:normal","run"],"最後の札まで数えた"]],[[["minimum:four","run"],"当てはまる札はない"],[["place:fixed","run"],"S2の札 2束"],[["place:named","run"],"S1の札 5束"],[["minimum:six","run"],"当てはまる札はない"],[["minimum:two","run"],"S1の札 5束、S2の札 2束"]],[[["run"],"印が付いた村 A、B"],[["method:separate","run"],"印が付いた村 A"],[["ledger:empty","run"],"印が付いた村 なし"]],[[["run"],"印が付いた村 A"],[["method:separate","run"],"その村の札を確かめた"],[["method:set","ledger:empty","run"],"印が付いた村 なし"]]];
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
