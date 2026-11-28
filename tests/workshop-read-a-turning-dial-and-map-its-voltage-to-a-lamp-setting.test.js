import test from 'node:test';
import assert from 'node:assert/strict';
import {dialAdcCalibration} from '../src/workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=dialAdcCalibration;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.adc.run([trials.adc.answer].flat()).plot.rows.map(r=>r[2]),["電圧3.3×割合","10ビット値＝電圧÷3.3×1023を最も近い整数に丸める","数は0〜1023"]);
 assert.deepEqual(trials.calibrate.run([trials.calibrate.answer].flat()).plot.rows.map(r=>r[2]),["明るさ0%","明るさ100%","範囲の端を越えない、異常時は状態を示す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-the-image-operations-of-a-trained-digit-recognition-model"]),false);
 assert.equal(visible(["workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(dialAdcCalibration).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
