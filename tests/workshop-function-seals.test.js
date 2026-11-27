import test from 'node:test';
import assert from 'node:assert/strict';
import {composeOperations,composeSeal} from '../src/compose-seals.js';
import {callbackOrder,callbackResult,callbackSigns} from '../src/callback-signs.js';
import {createSealModule,createSignHandlers,functionSealTrials,readSign} from '../src/workshop-function-seals.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';

const id='workshop-function-seals';

test('関数を受け取って別の関数を返し、元の値の各要素に渡せる',()=>{
 const increment=value=>value+1,double=value=>value*2;
 const operations=[composeOperations(increment,double),composeOperations(double,increment)];
 assert.deepEqual(operations.map(operation=>[1,3,2].map(operation)),[[4,8,6],[3,7,5]]);
 assert.equal(operations[0](3),composeSeal('increment','double')(3));
 assert.match(functionSealTrials.reuse.run([2]).lines[0],/4・10・22/);
});

test('札を押したときに保存した関数を呼び、捕捉先に応じた案内を出す',()=>{
 for(const mode of ['shared','separate']){
  const handlers=createSignHandlers(mode);
  for(const sign of callbackOrder){
   assert.equal(typeof handlers[sign],'function');
   assert.equal(readSign(handlers,sign),callbackSigns[callbackResult(mode,3,sign)]);
  }
 }
 const immediate=createSignHandlers('immediate');
 assert.equal(readSign(immediate,'moon'),null);
 assert.equal(readSign(immediate,'toString'),null);
});

test('公開された集計は窓口ごとの基準を保持し、公開しない変更操作は呼べない',()=>{
 const water=createSealModule(3),garden=createSealModule(5);
 assert.deepEqual(Object.keys(water),['summarize']);
 assert.equal(water.summarize([3,1,5]),8);
 assert.equal(garden.summarize([3,1,5]),5);
 assert.equal(water.summarize([]),0);
 const editable=createSealModule(3,'editable');
 assert.equal(editable.summarize([3,1,5]),8);
 editable.rewrite(0);
 assert.equal(editable.summarize([3,1,5]),9);
 assert.equal(water.summarize([3,1,5]),8);
});

test('４段階の判定が一致し、前の版を残す依頼の後に開く',()=>{
 const trials=Object.values(functionSealTrials),quest=newEntrances[id];
 assert.equal(quest.scenarios.length,4);
 for(const [index,trial] of trials.entries()){
  const stage=quest.scenarios[index];
  assert.match(stage.operationTrial,/^fpl-seals-/);
  for(const selection of [[],[0],[1],[2],[3],[0,1],[0,0]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=completed=>workshopQuestGroups(completed,false,true)[0].available.includes(id);
 assert.equal(available(['workshop-recursion-choice']),false);
 assert.equal(available(['workshop-pure-lists']),true);
 assert.equal(available([id]),true);
});
