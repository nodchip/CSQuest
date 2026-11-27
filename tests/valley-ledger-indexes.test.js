import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {dynamicHashIndex,ledgerSqlIndex,ledgerTreeTrial,repairLedgerLeaf,runGrowHash,runLeafSteps,runLedgerSqlIndex,runStaticBucket,runTreeDeletion,runTreeSplit,staticBucketFile} from '../src/valley-ledger-indexes.js';

test('B+ 木で葉を分けて境目を根に写し、葉をたどって範囲を探す',()=>{
 const {split,full,range}=ledgerTreeTrial();
 const root=split.tree.pages[split.tree.root];
 assert.deepEqual(root.keys,[20]);
 assert.deepEqual(root.children.map(id=>split.tree.pages[id].keys),[[10],[20,30]]);
 const visitedLeaves=range.pages.filter(id=>full.tree.pages[id].leaf);
 for(let i=1;i<visitedLeaves.length;i++)assert.equal(full.tree.pages[visitedLeaves[i-1]].next,visitedLeaves[i]);
 assert.deepEqual(range.found,[20,30,40,50]);
 assert.equal(runLeafSteps([2]).ok,false);
});

test('最後の鍵を消した葉で、貸せる隣と結合する隣を区別する',()=>{
 assert.deepEqual(repairLedgerLeaf(true),{action:'移す',leaves:[[20],[30]],separator:30});
 assert.deepEqual(repairLedgerLeaf(false),{action:'結合',leaves:[[20]],separator:null});
 assert.equal(runTreeDeletion([0]).ok,false);
});

test('固定の桶の追加頁にある行と、拡張可能な案内による検索を調べる',()=>{
 const stored=staticBucketFile(1);
 assert.deepEqual(stored.pages,[[0,4],[8,2]]);
 assert.deepEqual(stored.result,[8,'樹皮']);
 assert.deepEqual([...stored.stored].sort((a,b)=>a-b),[0,1,2,3,4,8]);
 assert.equal(staticBucketFile(0).stored.includes(0),false);
 assert.equal(staticBucketFile(2).result,null);
 const {hash,exact,range}=dynamicHashIndex();
 assert.equal(hash.depth,3);
 assert.equal(hash.buckets[hash.directory[1]].depth,1);
 assert.equal(exact.buckets.length,1);
 assert.deepEqual(range.found,[1,2,3,4]);
 assert.equal(range.buckets.length,4);
});

test('CREATE INDEX で列順を変えても行は同じで、模型の候補が変わる',()=>{
 assert.deepEqual([0,1,2].map(index=>ledgerSqlIndex(index,false).candidates.length),[5,2,3]);
 assert.deepEqual([0,1,2].map(index=>ledgerSqlIndex(index,true).candidates.length),[5,6,6]);
 for(const index of [0,1,2])assert.deepEqual(ledgerSqlIndex(index,false).rows,[1,6]);
});

test('７段階の試行と達成判定は正答を受理し、未選択は受理しない',()=>{
 const id='valley-ledger-indexes',steps=newEntrances[id].scenarios;
 const trials=[runTreeSplit,runLeafSteps,runTreeDeletion,runStaticBucket,runGrowHash,
  choice=>runLedgerSqlIndex(choice,false),choice=>runLedgerSqlIndex(choice,true)];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
