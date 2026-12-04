import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {documentCrudTrial,nestedSchemaResults,runDataKinds,runDocumentCrud,runDocumentFit,runDocumentStore,runKeyedStorage,runNestedSchema,villageMintSummary} from '../src/valley-document-model.js';

test('村単位の文書で明細2件を読み、控え番号は衝突を避ける',()=>{
 assert.match(runDocumentStore([0]).lines[0],/文書は 1 件、読む明細は 3 件/);
 assert.match(runDocumentStore([1]).lines[0],/文書は 1 件、読む明細は 2 件/);
 assert.match(runDocumentStore([2]).lines[0],/文書は 2 件、読む明細は 3 件/);
 assert.match(runKeyedStorage([0]).lines[1],/見つかりません/);
 assert.match(runKeyedStorage([2]).lines[1],/セージ 2束の控えが見つかりました/);
 assert.deepEqual(villageMintSummary(),[['東',5],['西',3]]);
});

test('備考の欠損と NULL、空の配列、各明細の欠損、束数の型と範囲を分ける',()=>{
 const results=nestedSchemaResults([0,1,2,3]);
 assert.deepEqual(results.map(({issues})=>!issues.length),[true,true,true,false,false,false,false,false,false,false,false,false,false,true]);
 assert.match(results[7].issues[0],/2件目.+count.+ありません/);
 assert.match(results[9].issues[0],/整数/);
 assert.match(results[12].issues[0],/文字/);
 assert.match(nestedSchemaResults([0,1,2,3,4])[1].issues[0],/note.+ありません/);
 assert.match(nestedSchemaResults([0,1,2,3,5])[2].issues[0],/1件以上/);
});

test('14例の要求を満たす規則の組は64通りで一つだけ',()=>{
 const passing=[];
 for(let mask=0;mask<64;mask++){
  const choice=[0,1,2,3,4,5].filter(i=>mask&(1<<i));
  if(runNestedSchema(choice).ok)passing.push(choice);
 }
 assert.deepEqual(passing,[[0,1,2,3]]);
});

test('CRUD で更新・削除する対象がなく、再度読んでも見つからない状態を調べる',()=>{
 assert.deepEqual(documentCrudTrial([3,1,4]),['更新する控えがありません。','削除する控えがありません。','P4 は見つかりません。']);
 assert.deepEqual(documentCrudTrial([2,0,3,1,4]),[
  'P4 を0束で作りました。','P4 は 0 束。','P4 を2束に変更しました。','P4 を削除しました。','P4 は見つかりません。',
 ]);
 assert.equal(runDocumentCrud([2,1,0,3,4]).ok,false);
});

test('6段階の試行と達成判定は正答を受理し、未選択は受理しない',()=>{
 const id='valley-document-model',steps=newEntrances[id].scenarios;
 const trials=[runDataKinds,runDocumentStore,runKeyedStorage,runNestedSchema,runDocumentFit,runDocumentCrud];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
