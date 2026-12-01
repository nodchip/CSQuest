import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk compares the observed results before it advances',()=>{
  const id='workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk';
  const scenes=[
    [[["format:voice","run"],"口頭だけで確認できなかった"],[["format:note","run"],"札で朝の鐘が三つ鳴る頃と分かった"]],
    [[["traveler:paper","format:note","turn:skip","run"],"次の人が呼ばれて申し込めなかった"],[["format:both","turn:hold","run"],"本人がその場で申し込めた"],[["traveler:voice","format:note","run"],"役割と時刻が分からず申し込めなかった"],[["format:both","run"],"本人がその場で申し込めた"]]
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

test('workshop-design-one-route-notice-that-works-in-several-conditions compares the observed results before it advances',()=>{
  const id='workshop-design-one-route-notice-that-works-in-several-conditions';
  const scenes=[
    [[["pack:call","weather:clear","run"],"迂回先 川沿いを選べた"],[["weather:wind","run"],"迂回先 どこへ行けばよいか分からなかった"],[["pack:cards","weather:night","run"],"分かれ道の札 内容は読めなかった"],[["pack:mix","weather:wind","run"],"北道は閉鎖、川沿いへと読めた"],[["weather:night","run"],"迂回先 川沿いを選べた"]],
    [[["traveler:seated","height:high","lever:easy","run"],"取っ手 手が届かなかった"],[["height:low","run"],"迂回先の札 川沿いの道が見えた"],[["traveler:cargo","lever:hard","run"],"迂回先の札 開けられなかった"],[["lever:easy","run"],"迂回先の札 川沿いの道が見えた"]]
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

test('workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning compares the observed results before it advances',()=>{
  const id='workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning';
  const scenes=[
    [[["place:quiet","light:color","sound:bell","run"],"鐘だけでは閉鎖と迂回先が分からなかった"],[["sound:speech","run"],"西門は閉鎖、南門へと聞こえた"],[["place:busy","run"],"音から用件が分からなかった"],[["light:words","run"],"西門は閉鎖、南門へと読めた"]],
    [[["hand:fingers","control:small","run"],"手元の札 開いた"],[["hand:bandage","run"],"手元の札 開かなかった"],[["control:wide","run"],"門の知らせ 西門は閉鎖、南門へ"],[["hand:key","control:small","run"],"手元の札 開かなかった"],[["control:wide","run"],"手元の札 開いた"]]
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
