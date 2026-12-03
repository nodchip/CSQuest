import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const channels = {
  bell: {name:'西門にいる係へ声をかける', minutes:2, recipients:['門番'], record:false},
  book: {name:'工房の共有帳に書く', minutes:30, recipients:['交代の係','隣村の係'], record:true},
  rider: {name:'隣村へ使いを出す', minutes:20, recipients:['隣村の係'], record:false},
};
const sendUpdate={
  prompt:'西門で板が落ちました。門番には五分以内に止めてもらい、あとで来る交代の係にも理由が伝わるようにしよう。',
  controls:Object.fromEntries(Object.entries(channels).map(([action,{name}])=>[action,name])),
  start:()=>({sent:[],note:''}),
  send(event,action){
    const {name,minutes,recipients}=channels[action];
    return {sent:[...new Set([...event.sent,action])],note:name+'。'+minutes+'分後に'+recipients.join('と')+'に伝わります。'};
  },
  read({sent}){
    const available=Object.entries(channels).filter(([action])=>sent.includes(action)).map(([,channel])=>channel);
    const fast=available.some(item=>item.minutes<=5&&item.recipients.includes('門番'));
    return [['五分以内に門番へ届くか',fast?'門番は通行を止めた':'門番はまだ知らない'],
      ['交代の係が読み返せるか',available.some(item=>item.record&&item.recipients.includes('交代の係'))?'共有帳に控えがある':'読み返せる控えがない']];
  },
  checks:{'門番へ五分以内に届ける':event=>event.sent.includes('bell'),
    '交代の係があとで読める控えを置く':event=>event.sent.includes('book')},
};

const handoff={
  prompt:'交代の係が西門を閉め続けるには、何が起きたか、誰がいつ次を確かめるかが必要です。一枚ずつ選んで共有帳に挟み、交代の係に読んでもらおう。',
  controls:{fact:'「板が落ちたので西門は閉鎖。東門は通れる」',owner:'「次の点検は日暮れ。門番のロウが知らせる」',guess:'「西門はたぶん日暮れに開く」',reset:'共有帳から今回の札を外す'},
  start:()=>({cards:[],note:''}),
  send(event,action){
    return action==='reset'?{cards:[],note:'今回の札を外しました。'}:
      {cards:[...new Set([...event.cards,action])],note:'選んだ札を挟みました。'};
  },
  read({cards}){
    return [['交代の係が今分かること',cards.includes('fact')?'板が落ちて西門が閉まった':'西門を閉めた理由が分からない'],
      ['日暮れにすること',cards.includes('guess')?'開くと書かれたので、点検前に旅人を通すおそれがある':
        cards.includes('owner')?'門番のロウから点検の結果を聞く':'誰にいつ聞くか分からない']];
  },
  checks:{'理由・通れる門・次の担当を一緒に伝える':event=>event.cards.includes('fact')&&event.cards.includes('owner')&&!event.cards.includes('guess')},
};

const approach={crystal:'水晶だけ',paper:'紙だけ',both:'水晶と係が時刻を記した紙'};
const mustMeet=measurement('受付は閉鎖の知らせをすぐ替えたい。峠の係は水晶が途切れても案内を読みたい。用意する案内を替えて、ふもとと峠で調べよう。',
 [['plan','用意する案内',approach],['place','試す所',{market:'水晶が通じるふもと',pass:'朝から水晶が通じない峠'}]],({plan,place})=>{
  const crystal=plan!=='paper'&&place==='market';
  const paper=plan!=='crystal';
  return [['今の知らせが届くまで',crystal?'すぐ読める':paper?'峠の係が歩いて紙を替えるまで掛かる':'ふもとからの知らせは届かない'],
    ['旅人に分かること',!crystal&&paper?'最後に確かめた時刻と通れる道を読める':
      crystal?'いま通れる道を読める':'最後に確かめた時刻も分からない']];
 },[
  {plan:'crystal',place:'market'},{plan:'crystal',place:'pass'},{plan:'paper',place:'market'},
  {plan:'both',place:'market'},{plan:'both',place:'pass'},
 ]);

const reviewRoute=measurement('水晶が切れた峠では、古い知らせだと分かるようにしてほしいと案内係が頼みました。次に何を確かめるか、係に渡す札を作ろう。',
 [['card','残す控え',{quick:'水晶は早いとだけ書く',meeting:'水晶と紙を置くと書き、作る担当だけ記す',trial:'峠で紙を読めた時刻と、次に替える当番を記す'}]],
 ({card})=>[['次の係ができること',card==='trial'?'峠で何分掛かったかを確かめ、次の当番に渡せる':
  card==='meeting'?'作り始められるが、峠で何ができればよいか不明':'水晶が通じない日の備えが決まらない']],
 [{card:'meeting'},{card:'trial'}]);

const swap=measurement('工房のアサとミオが一つの受け付け台を直します。一人は札を動かし、もう一人は受け付けの決まりと見比べます。受け持つ人を入れ替えて、空きがある時と最後の一枠を試そう。',
 [['worker','札を動かす人',{asa:'アサ',mio:'ミオ'}],['case','申し込む直前の空き',{many:'三つ',last:'最後の一つ'}]],({worker,case:seat})=>{
  const operator=worker==='asa'?'アサ':'ミオ', checker=worker==='asa'?'ミオ':'アサ';
  const remaining=(seat==='many'?3:1)-1;
  return [['札を動かす人',operator],['確かめる人',checker],
    ['申し込み後の空き',remaining+'つ。'+(remaining?'次の申し込みができる':'次の申し込みは断る')]];
 },[{worker:'asa',case:'many'},{worker:'mio',case:'last'}]);

const third=measurement('倉庫のセンが「取り消したあとも空きが増えるか」と聞きました。三人で最後の一枠を申し込んだあと、取り消しまで試そう。',
 [['path','今回試す手順',{book:'申し込みまで',cancel:'申し込んでから取り消す'}],
  ['people','試す人の分担',{same:'アサが札と確かめを受け持つ',together:'ミオが札を動かし、センが確かめ、アサが結果を控える'}]],({path,people})=>[
   ['戻った空き',path==='cancel'?'一つ空きが戻った':'空きは0のまま'],
   ['次の仕事に残るもの',people==='together'?'三人で見た札の状態が帳面に残った':'結果を次の人へ渡す係がいない'],
 ],[{path:'book',people:'same'},{path:'cancel',people:'together'}]);

const reviewStock=measurement('倉庫に空き札が3枚あります。前の道具は頼まれた数をそのまま引きます。頼む数を替えて、何枚なら受け付ける約束に合わないか確かめよう。',
 [['count','旅人が頼む札の数',{one:'1枚',three:'3枚',five:'5枚'}]],({count})=>{
  const request={one:1,three:3,five:5}[count];
  return [['申し込み後の結果','受け付け、残り'+(3-request)+'枚'],
    ['倉庫の約束',request<=3?'頼まれた札を渡す':'空きが足りないので断り、3枚残す']];
 },[{count:'one'},{count:'three'},{count:'five'}]);

const recheck=measurement('空きが足りないときは断るように、道具を直しました。よくある申し込み、空きと同じ数、空きより多い数をもう一度試そう。',
 [['count','旅人が頼む札の数',{one:'1枚',three:'3枚',five:'5枚'}]],({count})=>{
  const request={one:1,three:3,five:5}[count];
  const canBook=request<=3;
  return [['申し込み後の結果',canBook?'受け付け、残り'+(3-request)+'枚':'断り、残り3枚'],
    ['倉庫への報告',canBook?'札の枚数が合った':'空き札を引かずに断れた']];
 },[{count:'one'},{count:'three'},{count:'five'}]);

export const workshopTeamCoordination={
 'workshop-send-an-urgent-update-and-keep-a-written-team-decision':playEvents([sendUpdate,handoff]),
 'workshop-resolve-a-route-design-conflict-without-attacking-colleagues':changingConditions([mustMeet,reviewRoute]),
 'workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work':changingConditions([swap,third]),
 'workshop-review-a-reservation-change-with-an-inventory-boundary-test':changingConditions([reviewStock,recheck]),
};
