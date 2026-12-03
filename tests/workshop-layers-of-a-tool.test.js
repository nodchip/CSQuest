import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLayersOfAToolTrials} from '../src/workshop-layers-of-a-tool.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLayersOfAToolTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,[1,3,0,2],0]);
 assert.deepEqual(trials.library.run([trials.library.answer].flat()).plot.rows.map(r=>r[1]),["在庫3","在庫3","在庫0","記録なし","形式が不正","形式が不正"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[0]),["アプリ","仮想マシン・言語処理系","OS","ハードウェア"]);
 assert.deepEqual(trials.path.run([trials.path.answer].flat()).plot.rows.map(r=>r[0]),["1 アプリ","2 実行環境","3 OS","4 戻り"]);
 assert.deepEqual(trials.replacements.run([trials.replacements.answer].flat()).plot.rows.map(r=>r[2]),["在庫3のまま","同じ三種類の結果を受け取る","残数0を伝えられなくなる","在庫は同じに読める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-layers-of-a-tool';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='computer-building-blocks')?.available.includes(id)??false;
 assert.equal(visible(["workshop-parts-of-a-computer"]),false);
 assert.equal(visible(["workshop-sum-and-carry-gates"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLayersOfAToolTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-layers-of-a-tool";
 const trials=[[[["run"],"在庫3"],[["sheet:spaces","run"],"在庫3"],[["sheet:zero","run"],"在庫0"],[["sheet:missing","run"],"記録なし"],[["sheet:broken","run"],"形式が不正"]],[[["at:window","run"],"残りや失敗を係に伝える"],[["at:reader","run"],"読み取りを保管係に頼む"],[["at:keeper","run"],"必要なら棚から帳面を取り出すよう頼む"],[["at:shelf","run"],"帳面のしるしを渡す"]],[[["shelf","run"],"まだ帳面の場所が届いていない"],[["window","reader","keeper","shelf","return","run"],"在庫0"]],[[["run"],"在庫0"],[["part:storage","run"],"在庫0"],[["part:bad","run"],"記録なし"]]];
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
