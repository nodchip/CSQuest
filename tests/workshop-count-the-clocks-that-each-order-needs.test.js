import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {clocksEachOrderNeeds} from '../src/workshop-count-the-clocks-that-each-order-needs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clocksEachOrderNeeds;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.base.run([trials.base.answer].flat()).plot.rows.map(r=>r[3]),["1刻","2刻","3刻","150刻"]);
 assert.deepEqual(trials.wait.run([trials.wait.answer].flat()).plot.rows.map(r=>r[2]),["3回×4刻=12","2回×5刻=10","2回×5刻=10","150＋32=182刻"]);
 assert.deepEqual(trials.average.run([trials.average.answer].flat()).plot.rows.map(r=>r[3]),["2.08","1.82","完了した命令で割る"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[2]),["208刻×0.8 ns＝166.4 ns","182刻×1.0 ns＝182.0 ns","実際の全体の刻数を測るか時刻表を作る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-the-clocks-that-each-order-needs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-path-that-runs-the-workshops-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-run-the-independent-orders-first"]),false);
 assert.equal(visible(["workshop-connect-the-control-and-data-path"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(clocksEachOrderNeeds).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-count-the-clocks-that-each-order-needs";
 const trials=[[[["run"],"待ちを除く全部 140刻"],[["clock:second","run"],"待ちを除く全部 150刻"]],[[["run"],"札を待った刻 30、数を待った刻 32、道を選び直した刻 6、全部でかかった刻 208"],[["clock:second","run"],"全部でかかった刻 182"]],[[["run"],"割って出した数 2.08"],[["measure:kinds","run"],"一種類あたりで、一枚あたりは分からない"],[["clock:second","run"],"一種類あたりで、一枚あたりは分からない"],[["measure:jobs","run"],"割って出した数 1.82"]],[[["run"],"時計で測った長さ 166.4目盛り"],[["wait:same","run"],"同じ刻を一度ずつ数えた合計 206"],[["clock:second","run"],"同じ刻を一度ずつ数えた合計 180"],[["wait:apart","run"],"時計で測った長さ 182目盛り"]]];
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
