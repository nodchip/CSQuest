import test from 'node:test';
import assert from 'node:assert/strict';
import {tokenTrayCadSolid} from '../src/workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=tokenTrayCadSolid;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.construct.run([trials.construct.answer].flat()).plot.rows.map(r=>r[2]),["床をz=0、上面をz=8","中心は（14,12）、z=4から上面まで空ける","円の断面積はπ×4²"]);
 assert.deepEqual(trials.inspect.run([trials.inspect.answer].flat()).plot.rows.map(r=>r[2]),["面のつながりが成り立つか","期待した寸法と一致するか","深さと除いた量が合うか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led"]),false);
 assert.equal(visible(["workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(tokenTrayCadSolid).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
