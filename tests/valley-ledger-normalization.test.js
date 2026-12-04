import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {parcelRules} from '../src/valley-ledger-keys.js';
import {parcelLayout,parcelLayoutRows,runParcelAnomalies,runParcelAtomic,runParcelLayout,runParcelNormal,runShelfLayout,runShelfNormal,runSingleKeyNormal,shelfLayout,shelfNormalForm} from '../src/valley-ledger-normalization.js';

test('結合で復元できることと元の規則が保たれることを分けて判定する',()=>{
 const choices=[0,1,2].map(parcelLayout);
 assert.deepEqual(choices.map(result=>result.lossless),[false,true,true]);
 assert.deepEqual(choices.map(result=>result.missing.length),[2,0,1]);
 assert.deepEqual(choices[2].missing,[{left:6,right:1}]);
 assert.deepEqual([0,1,2].map(index=>parcelLayoutRows(index).joined.length),[5,3,3]);
 assert.equal(parcelLayoutRows(0).spurious.length,2);
 assert.equal(parcelLayoutRows(1).spurious.length,0);
});

test('2行で同じ列の全パターンから無損失性と従属性保存を照合する',()=>{
 const masks=Array.from({length:32},(_,i)=>i);
 const subset=(a,b)=>(a&b)===a;
 const legal=masks.filter(equal=>parcelRules.every(({left,right})=>!subset(left,equal)||subset(right,equal)));
 for(const index of [0,1,2]){
  const {parts,shared,lossless,missing}=parcelLayout(index);
  const counterexample=legal.some(equal=>subset(shared,equal)&&parts.every(part=>!subset(part,equal)));
  const projected=parts.map(part=>new Set(legal.map(equal=>equal&part)));
  const preserved=masks.every(equal=>!parts.every((part,i)=>projected[i].has(part&equal))||legal.includes(equal));
  assert.equal(lossless,!counterexample);
  assert.equal(missing.length===0,preserved);
 }
});

test('第3正規形の表を無損失の BCNF に分けても元の規則が一つ失われる',()=>{
 const result=shelfNormalForm();
 assert.equal(result.highest,'3NF');
 assert.deepEqual(result.keys,[3,5]);
 assert.deepEqual(result.violations.bcnf,{left:4,right:2});
 const split=shelfLayout(1);
 assert.deepEqual(split.forms,['BCNF','BCNF']);
 assert.equal(split.lossless,true);
 assert.equal(split.preserved,false);
 assert.deepEqual(split.missing.map(({left,right})=>({left,right})),[{left:3,right:4}]);
});

test('第1・第2・第3正規形の理由をそれぞれ試す',()=>{
 assert.equal(runParcelAtomic([2]).ok,false);
 assert.equal(runParcelNormal([1]).ok,true);
 assert.equal(runSingleKeyNormal([3]).ok,true);
 assert.equal(runShelfNormal([2]).ok,false);
 assert.equal(runShelfNormal([0]).ok,true);
});

test('7段階の試行と達成判定が正答を受理し、未選択は受理しない',()=>{
 const id='valley-ledger-normalization',steps=newEntrances[id].scenarios;
 const trials=[runParcelAnomalies,runParcelAtomic,runParcelNormal,runSingleKeyNormal,runParcelLayout,runShelfNormal,runShelfLayout];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});

test('trial results determine advancement',()=>{
 const id="valley-ledger-normalization";
 const trials=[[[["run"],"同じ講座に二つの名前が残った"],[["mode:split","run"],"帳面を直せた"],[["change:insert","run"],"M 月"],[["mode:combined","run"],"登録者がいないので書けない"],[["change:delete","run"],"講座の記録も消えた"],[["mode:split","run"],"T 太陽"]],[[["run"],"セージの束数 一欄では読めない"],[["rows:single","run"],"セージの束数 2束"]],[[["run"],"配達が一つに決まるか 決まる"],[["find:1","run"],"決まる欄 村番号・村名"],[["find:2","run"],"決まる欄 札番号・村番号・薬草・村名・束数"]],[[["run"],"札の控えを引いて分かる欄 札番号・村番号、村の一覧も引いて分かる欄 札番号・村番号・村名"],[["lookup:village","run"],"村の一覧も引いて分かる欄 村番号・村名"],[["lookup:name","run"],"村の一覧も引いて分かる欄 村名"]],[[["run"],"帳面を合わせた行 5行"],[["layout:1","run"],"帳面を合わせた行 3行、元にはない配達 なし、二冊を別々に読めば全ての約束を確かめられるか 全て確かめられる"],[["layout:2","run"],"確かめられない約束がある"]],[[["run"],"帳面で分かる欄 薬草・棚"],[["lookup:villageHerb","run"],"帳面で分かる欄 村・薬草・棚"],[["lookup:villageShelf","run"],"帳面で分かる欄 村・薬草・棚"]],[[["run"],"元の行だけに戻せるか 余分な組が入りうる"],[["layout:2","run"],"二冊に共通する欄 薬草、元の行だけに戻せるか 余分な組が入りうる"],[["layout:1","run"],"元の行だけに戻せるか 戻せる、別々に調べられない約束 村・薬草から棚が決まる"]]];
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
