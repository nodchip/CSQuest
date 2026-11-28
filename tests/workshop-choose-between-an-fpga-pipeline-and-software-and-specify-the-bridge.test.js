import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedFpgaAndCrossPlatform} from '../src/workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedFpgaAndCrossPlatform;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["固定の処理をパイプラインにし、初めに４周期、以後１周期ごとに結果","仕事の規則を変えやすい。別の処理も同じ計算機で動く","最初の遅れ、後の処理量、変更とつなぐ費用"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["符号の有無、幅、順序、単位と小数の扱い","値を渡した時と使える時、番号で対応づける","古い結果を今の入力と混同せず、停止や代替を伝える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller"]),false);
 assert.equal(visible(["workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedFpgaAndCrossPlatform).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
