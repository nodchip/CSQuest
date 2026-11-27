import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
test('未開放を含む達成の対象と現在受けられる件数を分ける',()=>{
 const local=['data-record','data-filter','data-join','valley-records','valley-ledger-io','valley-prepare-orders','valley-recover-reading','valley-database-pipeline','valley-query-cards','valley-schema-cards','valley-program-query','valley-transaction-rules','valley-lock-orders','valley-ledger-keys','valley-ledger-normalization','valley-er-model','valley-document-model','valley-map-reduce','valley-ledger-pages','valley-ledger-indexes','valley-query-operators','valley-query-plans','valley-index-tuning','valley-parallel-queries'];
 const groups=valleyQuestGroups(local,false);
 const quests=groups.flatMap(group=>group.quests);
 const available=groups.flatMap(group=>group.available);
 assert.deepEqual(available,local);
 assert.ok(quests.length>available.length);
 assert.equal(new Set(quests).size,quests.length);
 assert.equal(groups.reduce((count,group)=>count+group.remaining,0),0);
 assert.equal(groups.every(group=>group.complete),false);
 assert.ok(valleyQuestGroups(quests,true).every(group=>group.complete));
});
test('三変数の行基本変形は同じ約束の達成後に開く',()=>{
 const visible=(done,endgame)=>valleyQuestGroups(done,endgame).flatMap(group=>group.available).includes('valley-rowbalance-gaussian');
 assert.equal(visible(['valley-rowbalance-one','valley-rowbalance-clash'],true),false);
 assert.equal(visible(['valley-rowbalance-same'],false),false);
 assert.equal(visible(['valley-rowbalance-same'],true),true);
});
test('SQL の札を並べる依頼は台帳の流れを調べてから開く',()=>{
 const available=done=>valleyQuestGroups(done,false).flatMap(group=>group.available);
 assert.equal(available(['data-filter','data-join']).includes('valley-query-cards'),false);
 assert.equal(available(['valley-database-pipeline']).includes('valley-query-cards'),true);
 assert.equal(available(['valley-database-pipeline']).includes('valley-schema-cards'),false);
 assert.equal(available(['valley-query-cards']).includes('valley-schema-cards'),true);
 assert.equal(available(['valley-query-cards']).includes('valley-program-query'),false);
 assert.equal(available(['valley-schema-cards']).includes('valley-program-query'),true);
 assert.equal(available(['valley-query-cards']).includes('valley-transaction-rules'),false);
 assert.equal(available(['valley-schema-cards']).includes('valley-transaction-rules'),true);
 assert.equal(available(['valley-schema-cards']).includes('valley-lock-orders'),false);
 assert.equal(available(['valley-transaction-rules']).includes('valley-lock-orders'),true);
 assert.equal(available(['valley-query-cards']).includes('valley-ledger-keys'),false);
 assert.equal(available(['valley-schema-cards']).includes('valley-ledger-keys'),true);
 assert.equal(available(['valley-schema-cards']).includes('valley-ledger-normalization'),false);
 assert.equal(available(['valley-ledger-keys']).includes('valley-ledger-normalization'),true);
 assert.equal(available(['valley-query-cards']).includes('valley-er-model'),false);
 assert.equal(available(['valley-schema-cards']).includes('valley-er-model'),true);
 assert.equal(available(['valley-schema-cards']).includes('valley-document-model'),false);
 assert.equal(available(['valley-er-model']).includes('valley-document-model'),true);
 assert.equal(available(['valley-er-model']).includes('valley-map-reduce'),false);
 assert.equal(available(['valley-document-model']).includes('valley-map-reduce'),true);
 assert.equal(available(['data-filter','data-join']).includes('valley-ledger-pages'),false);
 assert.equal(available(['valley-database-pipeline']).includes('valley-ledger-pages'),true);
 assert.equal(available(['valley-database-pipeline']).includes('valley-ledger-indexes'),false);
 assert.equal(available(['valley-ledger-pages']).includes('valley-ledger-indexes'),true);
 assert.equal(available(['valley-ledger-pages']).includes('valley-query-operators'),false);
 assert.equal(available(['valley-ledger-indexes']).includes('valley-query-operators'),true);
 assert.equal(available(['valley-ledger-indexes']).includes('valley-query-plans'),false);
 assert.equal(available(['valley-query-operators']).includes('valley-query-plans'),true);
 assert.equal(available(['valley-query-operators']).includes('valley-index-tuning'),false);
 assert.equal(available(['valley-query-plans']).includes('valley-index-tuning'),true);
 assert.equal(available(['valley-query-plans']).includes('valley-parallel-queries'),false);
 assert.equal(available(['valley-index-tuning']).includes('valley-parallel-queries'),true);
});
test('各追加依頼は対応する二件を終えてから開く',()=>{
 for(const [id,inputs] of Object.entries({'valley-twophasejourney-compare':['valley-twophasejourney-crash','valley-twophasejourney-reject'],'valley-distributedjourney-compare':['valley-distributedjourney-all','valley-distributedjourney-semi'],'valley-quorumjourney-compare':['valley-quorumjourney-overlap','valley-quorumjourney-single'],'valley-shardjourney-compare':['valley-shardjourney-parity','valley-shardjourney-range'],'valley-replicajourney-compare':['valley-replicajourney-stale','valley-replicajourney-delivery'],'valley-rowbalance-same':['valley-rowbalance-one','valley-rowbalance-clash'],'valley-leftjoin-where':['valley-leftjoin-all','valley-leftjoin-on'],'valley-groupledger-compare':['valley-groupledger-count','valley-groupledger-sum'],'valley-sqlnull-compound':['valley-sqlnull-equal','valley-sqlnull-missing'],'valley-integrity-lab':['valley-query-lab','valley-tables-lab'],'valley-modeling-lookup':['valley-modeling-one','valley-modeling-many'],'valley-transaction-isolation':['valley-transaction-commit','valley-transaction-rollback'],'valley-query-compose':['valley-query-join','valley-query-select'],'valley-ledgersplit-name':['valley-ledgersplit-update','valley-ledgersplit-village'],'valley-journal-decide':['valley-journal-undo','valley-journal-redo']})){
  const available=done=>valleyQuestGroups(done,true).flatMap(g=>g.available).includes(id);
  assert.equal(available([inputs[0]]),false,id);assert.equal(available(inputs),true,id);
 }
});
