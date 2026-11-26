import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkLedgerRequest,herbalView,ledgerAccessPlan,ledgerReadPages,ledgerReservation,runDatabaseBuffer,runDatabaseComponents,runDatabaseIndependence,runDatabaseJournal,runDatabaseOrder,runDatabasePlans} from '../src/valley-database-pipeline.js';

test('all valid access plans return the same rows, but their cold page counts differ',()=>{
 const rows=herbalView('split');
 const modes=['scan','kind','combined'];
 for(const [min,expected,reads] of [[10,[1,4,6],[6,7,4]],[0,[1,3,4,6,8,10,12],[6,7,7]]]){
  const plans=modes.map(mode=>ledgerAccessPlan(mode,rows,'薬草',min));
  assert.deepEqual(plans.map(plan=>plan.returned.map(row=>row.id)),[expected,expected,expected]);
  assert.deepEqual(plans.map(plan=>plan.visits.length),reads);
 }
 assert.equal(checkLedgerRequest(['town','quantity'],10),'');
 assert.match(checkLedgerRequest(['shelfColor'],10),/存在しない列/);
 assert.match(checkLedgerRequest(['quantity'],'10'),/整数/);
});

test('the buffer reuses recently read pages and tracks reads separately from writes',()=>{
 const rows=herbalView('split'),combined=ledgerAccessPlan('combined',rows,'薬草',10).visits;
 const first=ledgerReadPages(combined,[],4);
 assert.deepEqual(first,{reads:['index',1,2,3],cache:['index',1,2,3]});
 assert.deepEqual(ledgerReadPages(combined,first.cache,4),{reads:[],cache:['index',1,2,3]});
 assert.deepEqual(ledgerReadPages([1,2,3,4,1,5],[],4),{reads:[1,2,3,4,5],cache:[3,4,1,5]});
});

test('reservations are atomic and the public view survives changing the storage layout',()=>{
 assert.deepEqual(ledgerReservation(12,4,false),{stock:12,orders:[],committed:false});
 assert.deepEqual(ledgerReservation(12,4,true),{stock:8,orders:[4],committed:true});
 assert.deepEqual(ledgerReservation(12,13,true),{stock:12,orders:[],committed:false});
 assert.deepEqual(herbalView('flat'),herbalView('split'));
 assert.deepEqual(herbalView('split')[3],{id:4,town:'北の村',kind:'薬草',quantity:11});
});

test('the diagram order and all five planned analyses reject incorrect choices',()=>{
 assert.equal(runDatabaseOrder([1,3,2,4,0]).ok,true);
 assert.equal(runDatabaseOrder([1,2,3,4,0]).ok,false);
 for(const [run,answer] of [[runDatabaseComponents,11],[runDatabasePlans,13],[runDatabaseBuffer,13],[runDatabaseJournal,14],[runDatabaseIndependence,11]]){
  for(let mask=0;mask<16;mask++){
   const choice=[0,1,2,3].filter(index=>mask&(1<<index));
   assert.equal(run(choice).ok,mask===answer);
  }
 }
});
