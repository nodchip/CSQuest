import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGrowthRules} from '../src/workshop-grow-branches-and-step-a-cell-garden-using-local-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGrowthRules;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.rewrite.run([trials.rewrite.answer].flat()).plot.rows.map(r=>r[2]),["最初の文字列はF","数字や括弧はFとして数えない"]);
 assert.deepEqual(trials.colonize.run([trials.colonize.answer].flat()).plot.rows.map(r=>r[2]),["誘引点は最も近い枝先に割り当てる","枝を直線で長さ0.5だけ伸ばす","同じ目印を毎回追わない"]);
 assert.deepEqual(trials.life.run([trials.life.answer].flat()).plot.rows.map(r=>r[2]),["3","2","4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-grow-branches-and-step-a-cell-garden-using-local-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited"]),false);
 assert.equal(visible(["workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopGrowthRules).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-grow-branches-and-step-a-cell-garden-using-local-rules";
 const trials=[[[["run"],"描いた枝の線の数 3"],[["times:2","run"],"描いた枝の線の数 9"],[["shape:two","run"],"描いた枝の線の数 16"]],[[["run"],"まだ残る実の目印 2"],[["growth:enough","run"],"枝先の位置 1.5、0／0、2.5"],[["growth:whole","run"],"まだ残る実の目印 0"]],[[["run"],"芽のある区画 2行3列、3行3列、4行3列"],[["turns:2","run"],"芽のある区画 3行2列、3行3列、3行4列"],[["seed:block","run"],"芽の残った数 4"],[["seed:glider","run"],"芽の残った数 5"]]];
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
