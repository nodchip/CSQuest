import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopIotLinkChoice} from '../src/workshop-connect-workshop-objects-by-the-link-that-fits-their-location.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopIotLinkChoice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.connect.run([trials.connect.answer].flat()).plot.rows.map(r=>r[2]),["館内と交換する状態","離れた部屋の値を館内へ届ける","物の名前だけを読む"]);
 assert.deepEqual(trials.gateway.run([trials.gateway.answer].flat()).plot.rows.map(r=>r[2]),["受け渡し機に届いたかを見る","届かない記録をいつ再送するか決める","館外からの応答を待たずにできることを決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-workshop-objects-by-the-link-that-fits-their-location';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming"]),false);
 assert.equal(visible(["workshop-check-two-simulated-toolpaths-against-a-tabletop-maze"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(workshopIotLinkChoice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
