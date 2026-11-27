import test from 'node:test';
import assert from 'node:assert/strict';
import {
 decodeForgePacked,forgePackedRecord,forgeRecoveryCopy,forgeRecoveryTrials,inspectForgeEcc,
} from '../src/forge-memory-recovery.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';

const id='forge-memory-recovery';

test('確認ビットは８つの１ビット誤りと全28組の２ビット誤りを区別する',()=>{
 const clean=inspectForgeEcc([]);
 assert.deepEqual(clean,{received:[0,1,1,0,0,1,1,0],syndrome:0,parity:0,diagnosis:'none'});
 for(let i=1;i<=8;i++){
  const single=inspectForgeEcc([i]);
  assert.equal(single.syndrome,i===8?0:i);
  assert.equal(single.diagnosis,i===8?'overall':'single');
  assert.equal(single.parity,1);
  for(let j=i+1;j<=8;j++){
   const double=inspectForgeEcc([i,j]);
   assert.equal(double.diagnosis,'double');
   assert.equal(double.parity,0);
  }
 }
 assert.equal(inspectForgeEcc([6]).syndrome,inspectForgeEcc([3,5]).syndrome);
 assert.match(forgeRecoveryTrials.correct.run([1]).lines[1],/数は 0、全体は 偶数/);
});

test('巡回が二つの誤りを分けると訂正でき、復旧には検査済みの必要な版を使う',()=>{
 const patrol=forgeRecoveryTrials.patrol.run([0]);
 assert.match(patrol.lines[0],/読取りで２ビット.*利用を止めました/);
 assert.match(patrol.lines[1],/巡回で１ビット.*読取りで１ビット.*受取りができました/);
 assert.equal(forgeRecoveryCopy(0),null);
 assert.equal(forgeRecoveryCopy(2),null);
 assert.equal(forgeRecoveryCopy(1).value,'灯の油は７本');
 assert.match(forgeRecoveryTrials.integrity.run([2]).lines[0],/確定した版２/);
});

test('短い符号から元の記録へ戻り、表を含めた容量の優劣が変わる',()=>{
 const {dictionary,packed,dataBits,fixedBits}=forgePackedRecord();
 assert.deepEqual(dictionary,{A:'0',C:'10',D:'110',B:'111'});
 const values=Object.values(dictionary);
 assert.ok(values.every(value=>values.every(other=>other===value||!other.startsWith(value))));
 assert.equal(dataBits,18);
 assert.equal(packed.length,dataBits);
 assert.equal(fixedBits,20);
 assert.equal(decodeForgePacked(packed,dictionary),'AAAAABBCCD');
 assert.equal(decodeForgePacked(packed+'1',dictionary),null);
 const format=forgeRecoveryTrials.format.run([0]);
 assert.match(format.lines[0],/26 ビット.*20 ビット/);
 assert.match(format.lines[1],/98 ビット.*100 ビット/);
});

test('７段階の選択と進行判定が一致し、記憶の行の依頼を終えると開く',()=>{
 const trials=Object.values(forgeRecoveryTrials);
 const quest=newEntrances[id];
 assert.equal(quest.scenarios.length,7);
 for(const [index,trial] of trials.entries()){
  const stage=quest.scenarios[index];
  assert.match(stage.operationTrial,/^ar-recovery-/);
  for(const selection of [[],[0],[1],[2],[3],[0,1],[0,0]]){
   assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
  }
 }
 const available=(completed,endgame)=>forgeStationQuestGroups('forge',completed,endgame)
  .find(group=>group.id==='cpu').available.includes(id);
 assert.equal(available(['forge-memory-workloads'],true),false);
 assert.equal(available(['forge-memory-maintenance'],true),true);
 assert.equal(available(['forge-memory-maintenance'],false),false);
 assert.equal(available([id],false),true);
});
