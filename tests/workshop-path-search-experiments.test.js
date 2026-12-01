import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge compares the observed results before it advances',()=>{
  const id='workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge';
  const scenes=[
    [[["mode:lower","run"],"最後の場所 B: 負担2"],[["mode:free","run"],"歩いた順 A → B → C → D"]],
    [[["site:ridge","bearing:both","run"],"東 同じ高さだった、西 同じ高さだった、北 下がった、南 下がった"],[["site:saddle","bearing:east","run"],"東 上がった、西 上がった"],[["bearing:both","run"],"東 上がった、西 上がった、北 下がった、南 下がった"],[["site:bowl","run"],"東 上がった、西 上がった、北 上がった、南 上がった"]],
    [[["mode:free","run"],"歩いた順 A → B → E → B → E"],[["mode:memory","run"],"歩いた順 A → B → E → C → D"]]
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

test('workshop-keep-two-route-candidates-until-the-searches-meet compares the observed results before it advances',()=>{
  const id='workshop-keep-two-route-candidates-until-the-searches-meet';
  const scenes=[
    [[["notes:first","run"],"着いた道 出発 → 赤い橋 → 休み場 → 到着、かかった費用 7"],[["notes:replace","run"],"着いた道 出発 → 青い橋 → 休み場 → 到着、かかった費用 4"]],
    [[["limit:one","run"],"調べた場所 出発 → 赤い橋 → 行き止まり、着いた道 行き先まで届かなかった"],[["limit:two","run"],"着いた道 出発 → 青い橋 → 休み場 → 到着、かかった費用 4"],[["limit:all","run"],"調べた場所 出発 → 赤い橋 → 行き止まり → 青い橋 → 休み場"]],
    [[["back:out","run"],"二つの調べ方が出会わなかった"],[["back:incoming","run"],"つながった道 出発 → 青い橋 → 休み場 → 到着、道の本数 3"]]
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

test('workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path compares the observed results before it advances',()=>{
  const id='workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path';
  const scenes=[
    [[["fence:middle","by:direct","run"],"見積もる歩数 3、実際に着く歩数 3"],[["by:detour","run"],"見積もりは実際を超えたか 実際より多かった"],[["fence:top","by:direct","run"],"見積もる歩数 3、実際に着く歩数 5"]],
    [[["marks:first","method:sum","run"],"着いた道 出発 → 青い橋 → 林 → 到着、かかった費用 5"],[["method:estimate","run"],"着いた道 出発 → 赤い橋 → 到着、かかった費用 8"],[["marks:high","method:sum","run"],"着いた道 出発 → 赤い橋 → 到着、かかった費用 8"]],
    [[["marks:first","run"],"実際より高い見積もり 一つもなかった"],[["marks:high","run"],"実際より高い見積もり 青い橋"]]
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
