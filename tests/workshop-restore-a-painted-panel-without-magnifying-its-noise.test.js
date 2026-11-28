import test from 'node:test';
import assert from 'node:assert/strict';
import {panelWienerDegradation} from '../src/workshop-restore-a-painted-panel-without-magnifying-its-noise.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=panelWienerDegradation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.model.run([trials.model.answer].flat()).plot.rows.map(r=>r[2]),["どの範囲に混ざったかを見積もる","雑音の強さを見積もる","失われた値は別の手がかりから推定"]);
 assert.deepEqual(trials.gain.run([trials.gain.answer].flat()).plot.rows.map(r=>r[2]),["観測は0.5×元の値＋ノイズ","Wienerの倍率＝H×Sx÷(H²×Sx＋Sn)","観測を割り戻すだけなら倍率1/H＝2"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-a-painted-panel-without-magnifying-its-noise';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening"]),false);
 assert.equal(visible(["workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(panelWienerDegradation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
