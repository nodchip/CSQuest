import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';

test('文庫の依頼は重複なく96件あり未開放が残ると全体は未達成',()=>{
 const groups=archiveQuestGroups(['archive-search','archive-filter','archive-searches','archive-title-work','archive-algorithm-choice','archive-search-policy','archive-sort-work','archive-run-sorting','archive-heap-work','archive-distribution-work','archive-pattern-work','archive-common-work','archive-regex-work','archive-gate-states','archive-nested-work','archive-state-elimination','archive-mirror-rules','archive-bounded-scroll','archive-copy-tape','archive-list-scrolls','archive-models','archive-pumping','archive-halting-review','archive-reductions','archive-style-handoff'],false);
 const all=groups.flatMap(g=>g.quests);
 assert.equal(all.length,96);assert.equal(new Set(all).size,96);
 assert.equal(groups.reduce((n,g)=>n+g.remaining,0),0);
 assert.equal(groups.every(g=>g.complete),false);
});
test('二つの準備を終えるとそれぞれの発展依頼が開く',()=>{
 const before=archiveQuestGroups([],true).flatMap(g=>g.available);
 assert.equal(before.includes('archive-tree-compare'),false);
 const after=archiveQuestGroups(['archive-tree-search','archive-tree-insert'],true).flatMap(g=>g.available);
 assert.equal(after.includes('archive-tree-compare'),true);
 assert.equal(after.includes('archive-strings-pipeline'),false);
});
test('すべて達成した分類だけに完了が付く',()=>{
 const groups=archiveQuestGroups([],true);
 const done=archiveQuestGroups(groups[0].quests,true);
 assert.equal(done[0].complete,true);assert.equal(done[1].complete,false);
 assert.ok(archiveQuestGroups(groups.flatMap(g=>g.quests),true).every(g=>g.complete));
});
test('各発展依頼は対応する二つがそろうまで開かない',()=>{
 const prerequisites={
  'archive-listjourney-compare':['archive-listjourney-mutable','archive-listjourney-persistent'],
  'archive-bloomjourney-candidate':['archive-bloomjourney-register','archive-bloomjourney-absent'],
  'archive-bayesscrolls-order':['archive-bayesscrolls-training','archive-bayesscrolls-classify'],
  'archive-fileaccess-compare':['archive-fileaccess-read','archive-fileaccess-remove'],
  'archive-filenames-release':['archive-filenames-alias','archive-filenames-open'],
  'archive-lowerbound-end':['archive-lowerbound-duplicate','archive-lowerbound-gap'],
  'archive-utfmessage-combine':['archive-utfmessage-ascii','archive-utfmessage-kana'],
  'archive-bstd-two':['archive-bstd-leaf','archive-bstd-single'],
  'archive-tree-compare':['archive-tree-search','archive-tree-insert'],
  'archive-complexity-compare':['archive-complexity-linear','archive-complexity-binary'],
  'archive-hash-deletion':['archive-hash-chain','archive-hash-linear'],
  'archive-collections-choose':['archive-collections-list','archive-collections-map'],
  'archive-avlbranches-lr':['archive-avlbranches-ll','archive-avlbranches-rr'],
  'archive-shelfresize-compare':['archive-shelfresize-copy','archive-shelfresize-rehash'],
  'archive-quickstones-duplicates':['archive-quickstones-first','archive-quickstones-middle'],
  'archive-treeorders-post':['archive-treeorders-pre','archive-treeorders-in'],
  'archive-linkedletters-compare':['archive-linkedletters-insert','archive-linkedletters-remove'],
  'archive-scrollretrieval-compare':['archive-scrollretrieval-narrow','archive-scrollretrieval-broad'],
  'archive-stack-undo':['archive-stack-stack','archive-stack-compare'],
  'archive-strings-pipeline':['archive-strings-split','archive-strings-replace'],
  'archive-expression-evaluate':['archive-expression-precedence','archive-expression-association'],
  'archive-version-release':['archive-version-snapshot','archive-version-merge'],
 };
 for(const [id,inputs] of Object.entries(prerequisites)){
  const available=done=>archiveQuestGroups(done,true).flatMap(g=>g.available).includes(id);
  assert.equal(available([inputs[0]]),false,id);
  assert.equal(available(inputs),true,id);
 }
});
