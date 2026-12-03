import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLanguagesAndReadingToolsTrials} from '../src/workshop-languages-and-reading-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLanguagesAndReadingToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.names.run([trials.names.answer].flat()).plot.rows.map(r=>r[2]),["名前なし。何を開くか分からない","配達の手順を開く","「次へ」では対象を特定しにくい"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-languages-and-reading-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inclusive-languages')?.available.includes(id)??false;
 assert.equal(visible(["workshop-energy-across-a-language-tool"]),false);
 assert.equal(visible(["workshop-task-languages","workshop-four-design-questions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLanguagesAndReadingToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-languages-and-reading-tools";
 const trials=[[[["run"],"仕掛けの返事 点灯した"],[["rule:changed","run"],"仕掛けの返事 合図の言葉が違う"],[["rule:normal","guide:hill","run"],"仕掛けの返事 点灯した"]],[[["run"],"配達の結果 月草を包んだ"],[["guide:hill","run"],"配達の結果 月草を包んだ"]],[[["run"],"伝わる名前 なし"],[["label:generic","run"],"伝わる名前 次へ"],[["label:full","run"],"伝わる名前 配達の手順を開く"]],[[["run"],"次に直す場所 伝わらない"],[["notice:text","run"],"次に直す場所 行き先"]]];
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
