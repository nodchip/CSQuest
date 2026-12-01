import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved compares the observed results before it advances',()=>{
  const id='workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved';
  const scenes=[
    [[["take:1","run"],"最後に勝った人 相手"],[["take:2","run"],"最後に勝った人 自分"]],
    [[["rule:regular","run"],"五個から勝てる取り方 2個取る"],[["rule:changed","run"],"控えの「二個取る」 今の決まりでは取れない、五個から勝てる取り方 1個か3個取る"]],
    [[["scope:one","run"],"四個のとき 勝てる手を書いていない"],[["scope:start","run"],"先に取る人が負ける、四個のとき 勝てる手を書いていない"],[["scope:whole","run"],"四個のとき 1個取れば勝てる"]],
    [[["order:more","run"],"最初に取った石 1個"],[["order:reply","run"],"最初に取った石 2個"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-use-another-practice-game-before-picking-the-festival-move compares the observed results before it advances',()=>{
  const id='workshop-use-another-practice-game-before-picking-the-festival-move';
  const scenes=[
    [[["policy:rate","run"],"次に練習する手 A"],[["policy:explore","run"],"Bの練習札についた点 1.724、次に練習する手 B"]],
    [[["style:first","run"],"勝った人 自分、Aの札 12勝／16局、Bの札 3勝／5局、練習の合計 21局"],[["style:best","run"],"勝った人 相手、Aの札 12勝／16局、Bの札 2勝／5局、練習の合計 21局"]],
    [[["purpose:practice","run"],"選んだ手 B"],[["purpose:final","run"],"選んだ手 A"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-narrow-the-lantern-towers-colors-before-backtracking compares the observed results before it advances',()=>{
  const id='workshop-narrow-the-lantern-towers-colors-before-backtracking';
  const scenes=[
    [[["stock:limited","run"],"Cと違う色を持てるBの候補 赤"],[["stock:free","run"],"Cと違う色を持てるBの候補 赤・緑"]],
    [[["first:red","run"],"試した回数 7回、決まった色 Aは緑、Bは赤、Cは緑"],[["first:green","run"],"試した回数 3回、決まった色 Aは緑、Bは赤、Cは緑"]],
    [[["passes:0","run"],"色の組み合わせ 4通り、色を決めるときの試行 7回"],[["passes:1","run"],"色の組み合わせ 2通り、色を決めるときの試行 5回"],[["passes:2","run"],"色の組み合わせ 1通り、色を決めるときの試行 3回"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
