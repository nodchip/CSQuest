import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopBufferShaderPipeline} from '../src/workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopBufferShaderPipeline;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.pipeline.run([trials.pipeline.answer].flat()).plot.rows.map(r=>r[2]),["画面へ向かう座標へ変換","三角形のどの部分が画面をおおうか","色の計算と、見える面を残す"]);
 assert.deepEqual(trials.assets.run([trials.assets.answer].flat()).plot.rows.map(r=>r[2]),["座標と各面の色を保持","各三角形で三つの頂点を指す","位置を変え、補間された色で描く"]);
 assert.deepEqual(trials.live.run([trials.live.answer].flat()).plot.rows.map(r=>r[2]),["同じ頂点と索引をもう一度描く","同じ形の手前と奥を比較する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-light-through-emission-reflection-and-scattering"]),false);
 assert.equal(visible(["workshop-add-emission-and-two-reflected-light-directions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopBufferShaderPipeline).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
