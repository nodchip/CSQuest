import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-map-direct-and-indirect-stakeholders-around-a-garden-route compares the observed results before it advances',()=>{
  const id='workshop-map-direct-and-indirect-stakeholders-around-a-garden-route';
  const scenes=[
    [[["person:traveler","run"],"荷を早く届けたい"],[["person:neighbor","run"],"大勢が通ると眠れない"],[["person:gardener","run"],"二か所の札が食い違うと困る"]],
    [[["plan:garden","time:day","gate:open","board:gate","run"],"目的地まで 5分"],[["time:night","run"],"隣の家に夜の足音 届いた"],[["plan:timed","run"],"隣の家に夜の足音 届かなかった"],[["time:day","gate:closed","run"],"目的地まで 12分"],[["board:both","run"],"目的地まで 8分"]]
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

test('workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse compares the observed results before it advances',()=>{
  const id='workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse';
  const scenes=[
    [[["notice:clear","action:continue","run"],"見回りの知らせ 登録されなかった"],[["notice:bundled","run"],"見回りの知らせ 新しく届くようになった"],[["notice:forced","run"],"札が残り、仕事に戻れない"],[["action:rest","run"],"次にすること 休憩に入る"]],
    [[["switch:no","request:stop","run"],"次の作業で休憩の札 出る"],[["switch:permanent","request:resume","run"],"次の作業で休憩の札 出ない"],[["switch:toggle","request:stop","run"],"この願いをかなえられたか かなえられた"],[["request:resume","run"],"次の作業で休憩の札 出る"]],
    [[["repeat:once","run"],"休憩に入った人 8人、仕事の邪魔になったと答えた人 2人"],[["repeat:repeat","run"],"休憩に入った人 12人、仕事の邪魔になったと答えた人 9人"]]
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
