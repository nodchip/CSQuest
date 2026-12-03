import {changingConditions,measurement} from './workshop-measurements.js';

const amounts={'5':'５本','2':'２本'};
const note=measurement('油は何本あるか、棚の札にその日の数が書いてあるよ。「棚の本数に３を足す」という札を置いて、棚の本数が変わる日も試してみよう。',
 [['oil','棚の札',amounts],['add','足す分',{'3':'３本','1':'１本'}]],
 ({oil,add})=>[['棚の札から読んだ数',oil],['合わせた本数',Number(oil)+Number(add)+'本'],['計算したあとの棚の札',oil+'本のまま']],
 [{oil:5,add:3},{oil:2,add:3},{oil:2,add:1}]);
const cards={count:['本数の札',5],place:['棚の名札','東'],check:['点検の札',true]};
const slips=measurement('棚には何本あるか、どの棚か、もう点検したかを書いてあります。それぞれ札を開き、数、言葉、はい・いいえのどれが書いてあるか見よう。',
 [['card','手に取る札',Object.fromEntries(Object.entries(cards).map(([id,[name]])=>[id,name]))]],
 ({card})=>{
  const [,value]=cards[card];
  return [['札の中身',{number:'数 ',string:'言葉 ',boolean:'はい・いいえの印 '}[typeof value]+(value===true?'はい':value)]];
 },Object.keys(cards).map(card=>({card})));
const grouping={outside:'二つの箱とは別に３本置く',inside:'二つの箱それぞれに３本足す'};
const stock=measurement('５本ずつ入った箱を二つ用意します。箱とは別に３本置く日と、箱それぞれに３本足す日では、全部で何本になるかな？',
 [['plan','３本をどこに置くか',grouping]],
 ({plan})=>[['全部の本数',(plan==='outside'?5*2+3:(5+3)*2)+'本'],['元の箱の札','５本のまま']],
 [{plan:'outside'},{plan:'inside'}]);
const brackets=measurement('今度は中身が少ない２本入りの箱を使う日もあります。一箱に３本足す手順を先に済ませ、同じ箱を二つ並べると合計はいくつになるかな？',
 [['oil','用意した箱',amounts]],
 ({oil})=>{
  const box=Number(oil)+3;
  return [['足した後の一箱',box+'本'],['並べた二箱',box*2+'本']];
 },[{oil:2},{oil:5}]);
const marks=measurement('棚番号は数字を左から並べて作ります。５を本数に使う数字として渡した時と、札に書いた文字として渡した時で、そこへ３を足す道具は何を返すか比べよう。',
 [['value','５の札',{count:'本数を表す数の５',name:'棚の名に使う文字の「５」'}]],
 ({value})=>{
  const input=value==='count'?5:'5',result=input+3;
  return [['道具が返したもの',typeof result==='number'?'本数 '+result+'本':'棚の印「'+result+'」']];
 },[{value:'count'},{value:'name'}]);
const reverse=measurement('点検が終わった棚には「はい」と書きます。まだ点検が必要な棚を知らせるには、この返事を反対にする道具を使うよ。両方の札を開いてみよう。',
 [['inspected','点検したか',{yes:'はい',no:'いいえ'}]],
 ({inspected})=>[['まだ点検が必要か',!(inspected==='yes')?'はい':'いいえ']],
 [{inspected:'yes'},{inspected:'no'}]);
const minus=measurement('帳面では、入れる５本を「＋５」、出す５本を「−５」と書きます。出す分を書く場合と、棚に残る分を「５−２」で求める場合を比べよう。',
 [['mode','帳面に書くこと',{remove:'５本から２本を渡す',opposite:'５本入れるのと反対の動き'}]],
 ({mode})=>[['帳面に書かれる数',mode==='remove'?String(5-2):String(-5)],['使った数',mode==='remove'?'５と２の二つ':'５だけ']],
 [{mode:'remove'},{mode:'opposite'}]);
const dispatch=measurement('油を配る棚は、３本以上あり、点検が終わっている棚です。片方だけを満たす場合も札を替えて、配ってよいか確かめよう。',
 [['oil','棚の油',{'3':'３本','2':'２本'}],['inspected','点検したか',{yes:'はい',no:'いいえ'}]],
 ({oil,inspected})=>{
  const enough=Number(oil)>=3,ready=inspected==='yes';
  const missing=[['油の本数',enough],['点検',ready]].filter(([,passed])=>!passed).map(([name])=>name);
  return [['油を配れるか',enough&&ready?'配る':'まだ配らない'],['足りない条件',missing.join('と')||'なし']];
 },[{oil:3,inspected:'yes'},{oil:3,inspected:'no'},{oil:2,inspected:'yes'}]);
const update=measurement('始めの帳面は５本。３本が届いた後、翌日さらに１本来る時の見込みを立てます。最初に見込みを求めるだけの場合と、届いた３本を先に帳面へ書く場合で比べよう。',
 [['save','届いた３本の扱い',{read:'３本足した数を読むだけ',save:'３本足した数を帳面に書く'}]],
 ({save})=>{
  const first=5,delivered=first+3;
  const recorded=save==='save'?delivered:first;
  return [['３本足した答え',delivered+'本'],['その後、帳面に書かれている数',recorded+'本'],
   ['帳面を読んで１本足した見込み',recorded+1+'本']];
 },[{save:'read'},{save:'save'}]);

export const workshopOpeningOilPlay={
 'workshop-expressions':changingConditions([note,slips,stock,brackets,marks,reverse,minus,dispatch,update]),
};
