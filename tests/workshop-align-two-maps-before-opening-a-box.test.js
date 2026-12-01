import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAlignTwoMapsBeforeOpeningABoxTrials} from '../src/workshop-align-two-maps-before-opening-a-box.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAlignTwoMapsBeforeOpeningABoxTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.address.run([trials.address.answer].flat()).plot.rows.map(r=>r[3]),["1438","1950"]);
 assert.deepEqual(trials.rights.run([trials.rights.answer].flat()).plot.rows.map(r=>r[2]),["ゲストで拒否","実機側で拒否","許可"]);
 assert.deepEqual(trials.devices.run([trials.devices.answer].flat()).plot.rows.map(r=>r[0]),["仮想の記録装置","別々のつながりを作る中継の道具","仮想ファイルシステムの共通窓口"]);
 assert.deepEqual(trials.hardware.run([trials.hardware.answer].flat()).plot.rows.map(r=>r[0]),["CPUのゲスト実行","CPUの二段階の変換、TLB","virtioなどのゲストとホストの共有のキュー"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-align-two-maps-before-opening-a-box';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-the-archive-from-a-checked-copy"]),false);
 assert.equal(visible(["workshop-give-each-workroom-the-power-it-needs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAlignTwoMapsBeforeOpeningABoxTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
