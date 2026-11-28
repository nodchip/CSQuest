import test from 'node:test';
import assert from 'node:assert/strict';
import {circuitAfterWiring} from '../src/workshop-check-the-circuit-after-wiring.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=circuitAfterWiring;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.flow.run([trials.flow.answer].flat()).plot.rows.map(r=>r[2]),["リセット・増加・上限の検査結果","部品と接続の一覧","置き場所、配線経路、タイミング報告","満たした条件と残った検査"]);
 assert.deepEqual(trials.report.run([trials.report.answer].flat()).plot.rows.map(r=>r[3]),["合格","不合格"]);
 assert.deepEqual(trials.integrate.run([trials.integrate.answer].flat()).plot.rows.map(r=>r[2]),["CPUからの読み出しで正しい状態が返る","同期後に値が安定し、必要な期間だけ保持される","他の領域へ読み書きが届かない","部品をつないだ結果を検証する"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[2]),["製品全体の回路を入れて容量を再確認","基板の端子や周辺回路とのタイミングも指定","温度や電圧など実際の使用条件で検証"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-circuit-after-wiring';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-circuit-that-follows-the-inputs"]),false);
 assert.equal(visible(["workshop-build-a-clocked-calculation-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(circuitAfterWiring).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
