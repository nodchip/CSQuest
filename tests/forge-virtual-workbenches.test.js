import test from 'node:test';
import assert from 'node:assert/strict';
import {
 faultAnswer,forgeFaultSequence,forgeManagementTrial,forgeVirtualTrials,managementAnswer,translateForgeAddress,
} from '../src/forge-virtual-workbenches.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';

const id='forge-virtual-workbenches';

test('同じ仮想番地とゲスト内の番地でも、二段階の変換で別の枠に届く',()=>{
 assert.deepEqual(translateForgeAddress('amber',670,'read'),{
  status:'available',page:2,offset:158,guestFrame:1,guestAddress:414,host:5,hostAddress:1438,
 });
 assert.deepEqual(translateForgeAddress('blue',670,'read'),{
  status:'available',page:2,offset:158,guestFrame:1,guestAddress:414,host:7,hostAddress:1950,
 });
});

test('書けない頁、まだ来ていない頁、対応がない頁を区別する',()=>{
 assert.equal(translateForgeAddress('amber',3*256,'write').status,'protected');
 assert.equal(translateForgeAddress('amber',3*256,'read').hostAddress,1536);
 assert.equal(translateForgeAddress('amber',4*256,'read').status,'missing');
 assert.equal(translateForgeAddress('blue',4*256,'read').status,'unmapped');
 assert.equal(forgeFaultSequence(faultAnswer).ok,true);
 assert.match(forgeFaultSequence(faultAnswer).lines.at(-1),/物理枠８から値15/);
 const early=forgeFaultSequence([1,3,0,2,4]);
 assert.equal(early.ok,false);
 assert.match(early.lines[3],/準備が済んでいない/);
 assert.equal(forgeManagementTrial([...managementAnswer,5]).ok,false);
});

test('別々のカーネルと割当ての上限を、動作と処理数で比べる',()=>{
 const {machines,budgets}=forgeVirtualTrials;
 assert.match(machines.run([1]).lines[0],/土台１が必要な道具は 動きます.*土台２が必要な道具は 動きます/);
 assert.match(machines.run([0]).lines[0],/土台１が必要な道具は この土台では動きません/);
 assert.match(budgets.run([0]).lines[1],/Ａは 1 個、Ｂは 3 個/);
 assert.match(budgets.run([0]).lines[2],/Ａは 2 個、Ｂは 0 個、使わなかった枠は 2 個/);
 assert.match(budgets.run([0]).lines[3],/Ａは 2 個、Ｂは 2 個/);
});

test('６段階の判定と操作が一致し、記憶内の比較を終えると開く',()=>{
 const {address,protect,machines,budgets}=forgeVirtualTrials;
 const runs=[address.run,protect.run,forgeFaultSequence,forgeManagementTrial,machines.run,budgets.run];
 assert.equal(newEntrances[id].scenarios.length,6);
 for(const [index,run] of runs.entries()){
  const stage=newEntrances[id].scenarios[index];
  assert.match(stage.operationTrial,/^sf-virtual-/);
  for(const selection of [[],[0],[1],[2],[4],[0,1],[0,0],stage.answer,stage.answer.toReversed()]){
   assert.equal(run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=(completed,endgame)=>forgeStationQuestGroups('forge',completed,endgame)
  .find(group=>group.id==='cpu').available.includes(id);
 assert.equal(available(['forge-memory-recovery'],true),false);
 assert.equal(available(['forge-memory-processing'],true),true);
 assert.equal(available(['forge-memory-processing'],false),false);
 assert.equal(available([id],false),true);
});
