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

test('２行で同じ列の全パターンから無損失性と従属性保存を照合する',()=>{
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

test('第３正規形の表を無損失の BCNF に分けても元の規則が一つ失われる',()=>{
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

test('第１・第２・第３正規形の理由をそれぞれ試す',()=>{
 assert.equal(runParcelAtomic([2]).ok,false);
 assert.equal(runParcelNormal([1]).ok,true);
 assert.equal(runSingleKeyNormal([3]).ok,true);
 assert.equal(runShelfNormal([2]).ok,false);
 assert.equal(runShelfNormal([0]).ok,true);
});

test('７段階の試行と達成判定が正答を受理し、未選択は受理しない',()=>{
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
