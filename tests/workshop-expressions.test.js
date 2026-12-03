import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';

test('trial results determine advancement',()=>{
 const id="workshop-expressions";
 const trials=[[[["oil:5","add:3","run"],"合わせた本数 8本、計算したあとの棚の札 5本のまま"],[["oil:2","run"],"合わせた本数 5本、計算したあとの棚の札 2本のまま"],[["add:1","run"],"合わせた本数 3本"]],[[["run"],"札の中身 数 5"],[["card:place","run"],"札の中身 言葉 東"],[["card:check","run"],"札の中身 はい・いいえの印 はい"]],[[["run"],"全部の本数 13本"],[["plan:inside","run"],"全部の本数 16本"]],[[["run"],"足した後の一箱 5本、並べた二箱 10本"],[["oil:5","run"],"足した後の一箱 8本、並べた二箱 16本"]],[[["run"],"道具が返したもの 本数 8本"],[["value:name","run"],"道具が返したもの 棚の印「53」"]],[[["run"],"まだ点検が必要か いいえ"],[["inspected:no","run"],"まだ点検が必要か はい"]],[[["run"],"帳面に書かれる数 3、使った数 ５と２の二つ"],[["mode:opposite","run"],"帳面に書かれる数 -5、使った数 ５だけ"]],[[["oil:3","run"],"油を配れるか 配る、足りない条件 なし"],[["inspected:no","run"],"足りない条件 点検"],[["oil:2","inspected:yes","run"],"足りない条件 油の本数"]],[[["run"],"３本足した答え 8本、その後、帳面に書かれている数 5本、帳面を読んで１本足した見込み 6本"],[["save:save","run"],"その後、帳面に書かれている数 8本、帳面を読んで１本足した見込み 9本"]]];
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
