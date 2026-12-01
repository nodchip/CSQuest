import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-test-who-can-view-shared-kiosk-information-after-a-visit compares the observed results before it advances',()=>{
  const id='workshop-test-who-can-view-shared-kiosk-information-after-a-visit';
  const scenes=[
    [[["viewer:traveler","after:leave","run"],"案内板から見えるもの 前の人の受付番号と来る時刻"],[["after:clear","run"],"案内板から見えるもの 自分の申し込みを始める札"],[["viewer:clerk","run"],"窓口の係が担当する申し込みだけ直せる"],[["viewer:public","run"],"案内板から見えるもの 空いている時刻と祭りの案内"]],
    [[["restart:old","fields:extra","run"],"再開した板で見える内容 前の人の受付番号と来る時刻と申し込む理由"],[["restart:fresh","run"],"再開した板で見える内容 空いている時刻と祭りの案内"],[["fields:needed","run"],"係が保管する内容 受付番号と来る時刻、受付番号と時刻で申し込みを続けられるか 続けられる"]]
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

test('workshop-compare-broad-side-effects-before-choosing-a-route-notice-system compares the observed results before it advances',()=>{
  const id='workshop-compare-broad-side-effects-before-choosing-a-route-notice-system';
  const scenes=[
    [[["plan:crystal","area:clear","run"],"迂回先を確かめた人 18人"],[["area:remote","run"],"迂回先を確かめた人 0人"],[["plan:paper","run"],"迂回先を確かめた人 11人"]],
    [[["plan:crystal","update:late","tracking:keep","run"],"ひと月に替える紙 0枚"],[["plan:paper","run"],"暗くなるまで古い道が出たまま、ひと月に替える紙 12枚"],[["update:early","run"],"暗くなる前に新しい迂回先を読めた"],[["tracking:drop","run"],"一人ずつの通り道の記録 残さなかった"]]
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
