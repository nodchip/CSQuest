import { changingConditions, measurement } from './workshop-measurements.js';

const assets={full:72,small:50,medium:60};
const board=measurement('持ち歩ける板で灯集めを遊びます。絵を置く場所は80目盛りです。絵と、描きかけを置く場所を選び、どこまで入るか調べよう。',
 [['art','絵札に使う場所',{full:'細かい絵、72目盛り',small:'小さな絵、50目盛り',medium:'境目が読める絵、60目盛り'}],
  ['buffer','描きかけを置く場所',{wide:'全部の絵を置く28目盛り',compact:'見えている分だけ20目盛り'}]],
 ({art,buffer})=>{
  const total=assets[art]+(buffer==='wide'?28:20);
  return [['絵と描きかけで使った場所',total+'目盛り'],['余った場所',total>80?'足りない '+(total-80)+'目盛り':(80-total)+'目盛り'],
   ['板で遊ぶときに',total>80?'これでは始められない':'場所に収まる。熱や指での操作は別に試す']];
 },[{art:'full',buffer:'wide'},{art:'small',buffer:'wide'},{art:'medium',buffer:'compact'}]);
const route=measurement('絵を手元の板で描くか、祭りの広間から届けるかを比べます。往復の知らせが山道で遅れた時も、灯を取ってから見えるまで何刻かかるか調べよう。',
 [['scheme','絵ができる場所',{local:'手元の板で描く',remote:'祭りの広間で描き、板へ送る'}],
  ['channel','板と広間の便',{clear:'片道1刻',slow:'片道4刻'}]],
 ({scheme,channel})=>{
  const local=scheme==='local',trip=channel==='clear'?1:4;
  const wait=local?5:2+2*trip;
  return [['絵を描く道具',local?'手元の板':'祭りの広間の机'],['灯を取ってから見えるまで',wait+'刻'],
   ['5刻以内に見えるか',wait<=5?'間に合った':'間に合わなかった']];
 },[{scheme:'local',channel:'clear'},{scheme:'remote',channel:'clear'},{scheme:'remote',channel:'slow'}]);

export const gamePlatformPlay={
 'workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets':changingConditions([board,route]),
};
