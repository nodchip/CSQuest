import {lanternLifecyclePlans,lanternLifecycleTotal} from './guide-lantern-lifecycle.js';
import {footprintPlans,footprintTotal} from './guide-system-footprint.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const repairNames=['今の灯りを修理','新しい灯りへ交換'];
function lampTotals(rate,full){
 return lanternLifecyclePlans.map((plan,i)=>[repairNames[i],String(full?lanternLifecycleTotal(plan,rate):plan.energy*rate)]);
}
const service=measurement('三年間、今と同じ明るさで案内を読めるようにしたいの。修理と交換を見比べる前に、二つで案内を続ける期間と明るさをそろえられるか確かめよう。',
 [['plan','比べる組',{equal:'どちらも同じ明るさで三年間',short:'交換だけ最初の一日',dim:'修理した方だけ灯りを弱める'}]],
 ({plan})=>[['修理した灯り','三年間・'+(plan==='dim'?'弱い明るさ':'今の明るさ')],
  ['新しい灯り',(plan==='short'?'一日':'三年間')+'・今の明るさ'],
  ['同じ案内ができるか',plan==='equal'?'比べられる':'働きか期間が違うのでそのまま比べられない']],
 [{plan:'equal'},{plan:'short'},{plan:'dim'}]);
const fullLife=measurement('灯りを使う刻だけ数えると、作ったときや片づけるときの負担は表に入りません。負担を同じ目盛りに換えて、使う分だけと、三つを足した全体を比べよう。',
 [['scope','数えるもの',{use:'使う間だけ',full:'作る時、使う間、片づけた後'}]],
 ({scope})=>lampTotals(0.2,scope==='full'),[{scope:'use'},{scope:'full'}]);
const power=measurement('案内を届ける明るさと三年間はそのままにして、灯りの力を作る町を替えます。同じ力を作るとき、負担の目盛りが0.2の町と0.5の町で、少ない方が変わるか見てみよう。',
 [['town','灯りの力を作る町',{low:'水車の町（0.2）',high:'別の町（0.5）'}]],
 ({town})=>lampTotals(town==='low'?0.2:0.5,true),[{town:'low'},{town:'high'}]);
const shared=measurement('入口の板は5、知らせを通す中継所は9、遠くの工房は12の目盛りを使います。中継所と工房のうち、この案内が使うのはそれぞれ三分の一です。入口だけ、設備を丸ごと、この案内の分だけを比べよう。',
 [['scope','帳面に載せる範囲',{board:'案内板だけ',all:'共用分も全部',share:'この案内の分'}]],
 ({scope})=>{
  const fraction={board:0,all:1,share:1/3}[scope];
  const relay=9*fraction,shop=12*fraction;
  return [['板',5],['中継所',relay],['工房',shop],['合計',5+relay+shop]];
 },[{scope:'board'},{scope:'all'},{scope:'share'}]);
const trade=measurement('新しい道具は近くで使う力が少なくなります。材料を採る里の水、工房で働く人の話、古い道具を引き取った控えを開こう。灯りの目盛りだけでは分からないことを調べます。',
 [['record','読む帳面',{power:'案内所が使う力',water:'材料を採る里の水',workers:'工房の作業の控え',returns:'使い終わった道具'}]],
 ({record})=>{
  const records={
   power:[['修理して使う',300],['交換して使う',120]],
   water:[['交換用の材料',5],['今の灯りの材料を残す',1]],
   workers:[['部品を磨く時に粉が舞い、別の場所で作業した日','2日'],['当番が変わってからの様子','まだ聞いていない']],
   returns:[['窓口で引き取った',4],['直せた',2],['行き先を調べている',2]],
  };
  return records[record];
 },[{record:'power'},{record:'water'},{record:'workers'},{record:'returns'}]);
const report=measurement('別の工房の職人が、なぜ77と96になったか知りたいそうです。合計のみを渡し、比べた期間、使った目盛り、どの段階を数えたかも添えた場合と見比べよう。',
 [['notes','控えに残す内容',{total:'数字だけ',trace:'期間・使った目盛り・数えた範囲も入れる'}]],
 ({notes})=>[['合計','77と96'],['数え直せるか',notes==='trace'?'三年間に0.2で換え、作る・使う・片づけの三つを数えた':'どの数を足したか分からない']],
 [{notes:'total'},{notes:'trace'}]);
const upkeep=measurement('部品を修理できる間は案内所で続けます。修理中に同じ明るさで案内できる予備の灯りがある日と、ない日を調べてから、どの案を比べるか決めよう。',
 [['spare','予備の灯り',{present:'使える',missing:'届いていない'}],['method','手入れ',{repair:'部品を直す',replace:'灯りを交換する'}]],
 ({spare,method})=>{
  const functioning=method==='replace'||spare==='present';
  return [['案内が続くか',functioning?'同じ明るさのまま続く':'直す間は案内が暗くなる'],
   ['次の仕事',functioning?'使う間の負担と道具の行き先を控える':'予備の灯りを先に手配する']];
 },[{spare:'present',method:'repair'},{spare:'missing',method:'repair'},{spare:'missing',method:'replace'}]);

const methods=measurement('案内は千件です。すべての道を探して送る台と、名前の札を使って必要な行だけ取り出す台を比べよう。名前の札を保管する仕事も確かめます。',
 [['plan','案内の台',{whole:'すべて探して送る',listed:'名前の札で探して必要な分だけ送る'}]],
 ({plan})=>{
  const value=footprintPlans[plan==='whole'?0:1];
  return [['探す',value.compute],['知らせを送る',value.transfer],['控えを保つ',value.storage],['待つ間',value.wait],['合計',footprintTotal(value)]];
 },[{plan:'whole'},{plan:'listed'}]);
const rest=measurement('明日の地図はまとめて送れます。今通れない道の札は、旅人が出発する前に届かないと困ります。毎回送る、全部まとめる、急ぎだけすぐ送る場合を試そう。',
 [['plan','送り方',{always:'変更のたびに送る',batch:'どの変更も夜にまとめる',urgent:'急ぎだけ先に送る'}]],
 ({plan})=>[['想定の目盛り',footprintTotal(footprintPlans[plan==='always'?1:2])],
  ['通行止め',plan==='batch'?'夕方に出発した旅人に届かない':'出発する前に旅人に届く']],
 [{plan:'always'},{plan:'batch'},{plan:'urgent'}]);
const scale=measurement('千件で41目盛り使う台と、千件で16目盛りの台があります。千件ごとに同じだけ増えると仮定し、新しい台が一日に千件と三千件を扱うときの合計を求めよう。',
 [['plan','案内の台',{old:'最初の台',new:'急ぎとまとめ送りを分けた台'}],
  ['count','一日の案内',{one:'千件',three:'三千件'}]],
 ({plan,count})=>{
  const per=footprintTotal(footprintPlans[plan==='old'?0:2]);
  return [['千件当たり',per],['一日の合計',per*(count==='one'?1:3)]];
 },[{plan:'old',count:'one'},{plan:'new',count:'one'},{plan:'new',count:'three'}]);
const homeOrDelivery=measurement('仕事を家でする日と、店へ行かずに荷を受け取る日をそれぞれ考えます。前より何が減り、何が増えたか、全部調べた場合と移動だけ調べた場合を比べよう。',
 [['case','くらしの変化',{home:'仕事を家でする',order:'買い物の荷を届けてもらう'}],
  ['scope','見た仕事',{travel:'移動だけ',all:'移動と他の仕事'}]],
 ({case:change,scope})=>{
  const travel=change==='home'?['通勤','6目盛り減る']:['店への往復','4目盛り減る'];
  const extra=change==='home'?['家と職場を暖める','7目盛り増える']:['梱包と積み直し','3目盛り増える'];
  return [travel,scope==='all'?extra:['残り','まだ見ていない'],
   ['この例の差',scope!=='all'?'決められない':change==='home'?'1目盛り増える':'1目盛り減る']];
 },[{case:'home',scope:'travel'},{case:'home',scope:'all'},{case:'order',scope:'travel'},{case:'order',scope:'all'}]);
const approval=measurement('町どうしで帳面を確かめます。六人に同じ計算を競ってもらう場合と、預けた印をもとに当番を選び、全員が結果を確かめる場合の仕事の数を比べよう。',
 [['plan','帳面を確かめる方法',{race:'六人が計算を競う',duty:'印を預けた一人を当番にする'}]],
 ({plan})=>{
  const witnesses=6,calculators=plan==='race'?witnesses:1;
  return [['帳面を作るところまで計算した人',calculators+'人'],['できた帳面を照らした人',witnesses+'人'],
   ['送った知らせ',calculators+witnesses+'通']];
 },[{plan:'race'},{plan:'duty'}]);
const answering=measurement('見本で練習してから旅人の質問に答える台です。答える回数を変え、端末だけを調べた場合と、遠くの台を動かす負担や冷やす負担も入れた場合を比べよう。',
 [['visits','質問の数',{two:'2回',ten:'10回'}],['scope','数えたところ',{reader:'手元だけ',all:'手元と遠くの台'}]],
 ({visits,scope})=>{
  const count=visits==='two'?2:10;
  const remote=scope==='all';
  return [['手元',count],['遠くで最初に練習',remote?20:'未確認'],['遠くで答える分と冷やす分',remote?4*count:'未確認'],
   ['合計',remote?20+5*count:'未確認']];
 },[{visits:'two',scope:'reader'},{visits:'two',scope:'all'},{visits:'ten',scope:'all'}]);
const displaced=measurement('町で受け付けていた案内を、遠くの工房にも頼むことにしました。町の負担と工房へ移った仕事の量を比べ、旅人の相談と働く人の話も別の控えで確かめよう。',
 [['scope','読む帳面',{one:'町だけ',both:'町と遠くの工房',people:'旅人と当番の話'}]],
 ({scope})=>scope==='people'?[
  ['遠くから相談できた旅人','6人'],['町の窓口を訪ねた旅人','4人減った'],
  ['工房の新しい当番','夕方も返事をする'],
 ]:[['町の手入れの負担','7目盛り減る'],
  ['遠くの工房と、長く知らせを送る負担',scope==='one'?'未確認':'9目盛り増える'],
  ['二つを数えた結果',scope==='one'?'未確認':'2目盛り増える']],
 [{scope:'one'},{scope:'both'},{scope:'people'}]);
export const guideEcoPlay={
 'guide-lantern-lifecycle':changingConditions([service,fullLife,power,shared,trade,report,upkeep]),
 'guide-system-footprint':changingConditions([methods,rest,scale,homeOrDelivery,approval,answering,displaced]),
};
