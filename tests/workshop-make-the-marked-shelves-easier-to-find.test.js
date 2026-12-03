import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {markedShelvesEasierToFind} from '../src/workshop-make-the-marked-shelves-easier-to-find.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=markedShelvesEasierToFind;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.phase.run([trials.phase.answer].flat()).plot.rows.map(r=>r[3]),["25%","25%","100%"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[5]),["58.17%","100%","58.17%"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[1]),["当たりか固定の判定で確かめる","同じ規則を使って何回かけたか","判定の準備、実行、やり直しにかかる時間"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-the-marked-shelves-easier-to-find';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-the-rhythm-in-the-fourier-mirrors"]),false);
 assert.equal(visible(["workshop-build-a-period-trial-for-the-boxes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(markedShelvesEasierToFind).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-make-the-marked-shelves-easier-to-find";
 const trials=[[[["run"],"当たりが出る割合 25%"],[["step:mark","run"],"光の強さ -0.5"],[["step:spread","run"],"当たりが出る割合 100%"]],[[["run"],"見つかる割合 6.25%"],[["round:3","run"],"見つかる割合 96.13%"],[["round:4","run"],"見つかる割合 58.17%"],[["shelf:many","round:1","run"],"見つかる割合 100%"],[["shelf:wide","round:3","run"],"見つかる割合 96.13%"]],[[["run"],"開いた札 当たりの印"],[["sample:miss","run"],"開いた札 外れの札"]]];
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
