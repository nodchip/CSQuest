import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFindTheFileBehindTheSharedPathTrials} from '../src/workshop-find-the-file-behind-the-shared-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFindTheFileBehindTheSharedPathTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.mount.run([trials.mount.answer].flat()).plot.rows.map(r=>r[1]),["本館の古い案内","遠方の新しい案内","本館の古い案内","本館の古い案内"]);
 assert.deepEqual(trials.permission.run([trials.permission.answer].flat()).plot.rows.map(r=>r[3]),["許可","拒否","拒否","許可"]);
 assert.deepEqual(trials.shared.run([trials.shared.answer].flat()).plot.rows.map(r=>r[2]),["AB","ABC","ABC"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[0]),["一時ファイルで作り終えてから同じ保存先の名前へ置く","複数の人が同じ台帳の内容を変更する","役分担に合わせて、対象ごとの許可を決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-the-file-behind-the-shared-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='organize-the-workshop-files')?.available.includes(id)??false;
 assert.equal(visible(["workshop-recover-a-delivery-without-duplicating-it"]),false);
 assert.equal(visible(["workshop-read-the-ledger-with-the-right-mode"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFindTheFileBehindTheSharedPathTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-find-the-file-behind-the-shared-path";
 const trials=[[[["open","run"],"開いている本 本館の案内"],[["mount","run"],"案内の先 遠くの書庫の案内、開いている本 本館の案内"],[["unmount","run"],"案内の先 本館の案内"]],[[["run"],"返事 読めた"],[["door:shut","run"],"返事 入り口で止まった"],[["door:walk","work:remove","leaf:write","run"],"返事 名札を外す許しがない"],[["door:change","leaf:read","run"],"返事 名札を外せた"]],[[["link","append","run"],"正面の札 収穫、予備の札 収穫"],[["replace","run"],"正面の札 新しい地図、予備の札 収穫"]],[[["run"],"途中で棚を見た人 山道"],[["plan:complete","run"],"途中で棚を見た人 旧道"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
