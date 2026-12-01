import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-account-for-the-crates-already-due-before-ordering-more compares the observed results before it advances',()=>{
  const id='workshop-account-for-the-crates-already-due-before-ordering-more';
  const scenes=[
    [[["sent:0","run"],"今ある箱 4箱、翌朝までに頼む箱 1箱"],[["sent:3","run"],"今ある箱 1箱、翌朝までに頼む箱 4箱"]],
    [[["pending:0","order:check","run"],"今ある箱 1箱、新しく頼む箱 4箱、明朝そろう見込み 5箱"],[["pending:4","run"],"新しく頼む箱 0箱、明朝そろう見込み 5箱"],[["order:repeat","run"],"新しく頼む箱 4箱、明朝そろう見込み 9箱"]],
    [[["authority:wait","run"],"運び賃 0枚、借りる箱 0箱、翌朝に使える箱 1箱、明朝までに あと4箱必要"],[["authority:yes","run"],"運び賃 2枚、借りる箱 4箱、翌朝に使える箱 5箱、明朝までに 必要な箱がそろう"],[["authority:no","run"],"借りる箱 0箱、翌朝に使える箱 1箱"]]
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

test('workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you compares the observed results before it advances',()=>{
  const id='workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you';
  const scenes=[
    [[["result:missing","run"],"見つからなかったことを小さな声と伏せた顔で知らせる"],[["result:found","run"],"見つかったことを明るい声で知らせる、旅人から確かめられたこと 返事はまだない"]],
    [[["reply:none","run"],"人形がすること 荷は動かさず、どれか選んでもらう"],[["reply:right","run"],"人形がすること 右の荷を運ぶ"],[["reply:hatch","run"],"人形がすること 右の受け取り口で受け取る"],[["reply:wait","run"],"人形がすること ここで待つ"]],
    [[["method:voice","hearing:clear","run"],"受け取った知らせ 右の荷を受け取り口へ運んでよいですか"],[["hearing:noisy","run"],"受け取った知らせ 運び先は分からない、その場でできること 荷は動かさず、別の伝え方を頼む"],[["method:both","run"],"その場でできること 運んでよいか選ぶ・やめる"]]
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

test('workshop-show-who-is-answering-and-keep-the-choice-with-the-person compares the observed results before it advances',()=>{
  const id='workshop-show-who-is-answering-and-keep-the-choice-with-the-person';
  const scenes=[
    [[["request:path","run"],"人形がすること 通れる道を二つ示す、旅人が決めること 道を選ぶ"],[["request:boat","run"],"人形がすること 空いている便を一つ示す、旅人が決めること 予約を入れるか決める"],[["request:person","run"],"人形がすること 係の札を示す、旅人が決めること 人に相談する"]],
    [[["aim:walk","rule:visitor","run"],"先に勧める店 楡の店、勧めた理由 広場から近い"],[["aim:price","run"],"先に勧める店 舟の店、勧めた理由 品が安い"],[["aim:walk","rule:sponsor","run"],"先に勧める店 舟の店、勧めた理由 案内所へ銅貨を出している"]],
    [[["when:late","choice:stay","run"],"初めの返事 ご用件は何ですか、誰が答えたか分かった時 用件を話した後"],[["when:early","run"],"初めの返事 案内人形です。係とも話せます、誰が答えたか分かった時 用件を話す前"],[["choice:handoff","run"],"その後 人の係が用件を聞く"]]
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
