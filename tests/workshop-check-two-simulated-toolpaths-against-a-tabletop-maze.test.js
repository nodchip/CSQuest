import test from 'node:test';
import assert from 'node:assert/strict';
import {mazeCadCamPathCheck} from '../src/workshop-check-two-simulated-toolpaths-against-a-tabletop-maze.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mazeCadCamPathCheck;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.pathMode.run([trials.pathMode.answer].flat()).plot.rows.map(r=>r[2]),["0 mm³","約168.73 mm³","曲がる順と工具の全体を比較"]);
 assert.deepEqual(trials.commands.run([trials.commands.answer].flat()).plot.rows.map(r=>r[2]),["移動の増分と混同しない","仮定したz=8で台の上のz=6と離れる","加工する深さと各曲がり角の座標","最後に上へ上げて終わる"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[2]),["原点、座標、深さ、終了","位置、送り、終了は一致","固定や実機との干渉は別の条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-two-simulated-toolpaths-against-a-tabletop-maze';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time"]),false);
 assert.equal(visible(["workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(mazeCadCamPathCheck).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
