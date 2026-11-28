import test from 'node:test';
import assert from 'node:assert/strict';
import {fabricationAnd3dPrintingPlan} from '../src/workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fabricationAnd3dPrintingPlan;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["単純な高さの計算では40層","刃が届く幅や角、出る削りくず","継ぎ目、組立時の寸法と強さ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["模型は幅40 mm、奥行25 mm、高さ8 mm","スライサーの経路や材料・装置に合うかを調べる","木札が入るか、角や寸法を測り許容差を比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality"]),false);
 assert.equal(visible(["workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(fabricationAnd3dPrintingPlan).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
