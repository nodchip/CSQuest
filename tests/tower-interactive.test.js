import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('tower trials calculate the frame and observations before advancing',()=>{
 const cases=[[[["sender","run"],"1枚目に届け先の印が必要"],[["clear","destination","sender","kind","text","seal","run"],"順に読めた"]],[[["run"],"46ます、受け手の返事 まだ短い"],[["pad:exact","run"],"64ます、受け手の返事 必要な長さがある"]],[[["run"],"C0018DF7、受け手の返事 印が一致した"],[["damage:changed","run"],"B706BD61、受け手の返事 印が違うので受け取らない"]],[[["run"],"甲→乙・乙→甲、重なった知らせ なし"],[["wire:shared","run"],"どちらも届かない"]],[[["run"],"残り 2刻、Ｂが送れたか 空いてから送れた"],[["count:keep","run"],"残り 0刻、Ｂが送れたか Ａの知らせと重なった"]],[[["run"],"聞き取れた声 なし、声が重なった刻 1刻"],[["time:later","run"],"聞き取れた声 Ａ、Ｃ、声が重なった刻 0刻"]],[[["run"],"渡った、送り手の次の仕事 返事を確認して終了"],[["loss:letter","run"],"渡らなかった、送り手の次の仕事 成功が分からない"],[["loss:reply","run"],"渡った、送り手の次の仕事 成功が分からない"]],[[["run"],"灯台の範囲外で届かない"],[["tower:b","run"],"つなぎ直してから送れた"]]];
 for(const [stage,comparisons] of cases.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment('tower-wired-wireless',stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment('tower-wired-wireless',stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});

test('two relay routes calculate delivery and preserve separate groups',()=>{
 const cases=[[[["run"],"西の待ち 9通、東の待ち 0通"],[["split:equal","run"],"西の待ち 0通、東の待ち 0通"],[["split:westTwo","run"],"西の待ち 0通、東の待ち 3通"]],[[["run"],"西で止まった 12通、東で渡せた 12通"],[["plan:east","run"],"東で渡せた 15通、東の待ち 9通"],[["plan:limit","run"],"東の待ち 0通、受付で止めた 9通"]],[[["run"],"村にある地図、書庫への往復 ０回"],[["request:record","run"],"書庫から取り寄せた記録、書庫への往復 １回"]],[[["run"],"村の西の窓口、本文 門では読めない"],[["number:18","run"],"村の東の窓口、本文 門では読めない"],[["number:99","run"],"届け先の控えがない"],[["number:18","envelope:open","run"],"村の東の窓口、本文 本文を確かめられる"]],[[["count:eight","run"],"予定の控え 4通、次に確かめること 予定と違う"],[["day:market","run"],"予定の控え 8通、次に確かめること 予定どおり届いた"]],[[["run"],"東の書庫、新しい指図 受け取れない"],[["request:newOffice","run"],"決まりの札が来るまで待つ"],[["signal:fits","run"],"新しい窓口の札を受け取れる"]],[[["east","send","run"],"東の塔に書庫への札がない"],[["reset","rule","east","send","run"],"知らせの行方 書庫へ届いた"]],[[["run"],"一番目の学び舎、元の送り先と合うか 合う"],[["tag:200","run"],"二番目の学び舎、元の送り先と合うか 別の学び舎へ着く"]],[[["run"],"一番目の学び舎の南の机"],[["outer:keep","run"],"学び舎や机が分からない"]],[[["rule:mix","run"],"二つの学び舎が混ざらないか 未確認"],[["check:isolate","run"],"二つの学び舎が混ざらないか 混ざる"],[["rule:separate","run"],"二つの学び舎が混ざらないか 混ざらない"]]];
 for(const [stage,comparisons] of cases.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment('tower-programmable-relay',stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment('tower-programmable-relay',stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
