import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93];
const people={steady:'握る力が弱い旅人',splint:'手に添え木をしている旅人',cargo:'片手で荷を運ぶ旅人'};
const gateVisits={
  steady:{pull:3,reach:9,grip:true,words:'握って引けるけれど、固い戸は途中で止まります。'},
  splint:{pull:9,reach:9,grip:false,words:'いまは指を曲げられません。手のひらで押すことならできます。'},
  cargo:{pull:8,reach:5,grip:true,words:'片手だけ空いています。荷を下ろさないと高い取っ手には届きません。'},
};
function openGate({visitor,handle,height}) {
  const {pull,reach,grip}=gateVisits[visitor];
  const canReach=reach>=(height==='high'?8:5);
  if(!canReach) return '取っ手に届かなかった';
  if(handle==='push') return '手のひらで押して通れた';
  if(!grip) return '指で握れなかった';
  return pull>=7?'取っ手を引いて通れた':'戸を引く途中で止まった';
}
const assumptions=changingConditions([
  measurement('同じ戸の前で三人が困っています。どこで止まるのか、外から見ただけでは分かりません。戸を試してもらい、本人の話を一人ずつ聞きましょう。',[
    ['visitor','戸を試す人',people],
  ],({visitor})=>[['本人の話',gateVisits[visitor].words],['今の戸',openGate({visitor,handle:'pull',height:'high'})]],
  Object.keys(people).map(visitor=>({visitor})),({visitor})=>
    colorGrid(Object.keys(people).map(key=>key===visitor?gold:dark),3,'左から三人の旅人。選んだ旅人の話と、戸を試した結果は下に表示します。',23)),
  measurement('軽く押せる取っ手を作りました。高さを元のままにしたときと、低い位置へ移したときで、同じ旅人がひとりで通れるか試します。',[
    ['visitor','戸を試す人',people],
    ['handle','戸の開け方',{pull:'小さい輪を握って引く',push:'広い板を軽く押す'}],
    ['height','取っ手の位置',{high:'高い位置',low:'低い位置'}],
  ],settings=>[['戸を通るまで',openGate(settings)]],
  [{visitor:'steady',handle:'push',height:'high'},{visitor:'splint',handle:'push',height:'high'},
    {visitor:'cargo',handle:'push',height:'high'},{visitor:'cargo',handle:'push',height:'low'}]),
]);

const preview={builder:'工房だけで見て決める',final:'出来上がった後に一度だけ頼む',together:'下見・試作・確かめ直しに招く'};
const invite={none:'その場で試してもらう',agreed:'試すことと記録する範囲を先に相談する'};
const grip=changingConditions([
  measurement('門を使う人に、どんなときに困るか教えてもらい、取っ手の試作も手伝ってもらいたいそうです。いつ声をかけ、何を一緒に決めるかで、工房に届く話がどう変わるか確かめましょう。',[
    ['visit','使う人に声をかける時期',preview],
    ['invite','試作前の相談',invite],
  ],({visit,invite})=>{
    const agreed=invite==='agreed'&&visit!=='builder';
    return [['話を聞けた場面',visit==='builder'?'工房での下見だけ':visit==='final'?'出来上がった戸を使うところ':'実際に通る場所、試作、手直し後の三つ'],
      ['本人と決めたこと',agreed?'試す操作、都合のよい時刻、記録を残す範囲':'試し方と記録を一緒には決めていない']];
  },[{visit:'builder',invite:'none'},{visit:'final',invite:'agreed'},{visit:'together',invite:'agreed'}],
  ({visit})=>colorGrid([visit!=='final'?blue:dark,visit==='together'?blue:dark,visit!=='builder'?blue:dark],3,
    '左から下見、試作、手直し後の確認。青い枠は話を聞いた場面です。下見だけの案は工房の見立てです。',24)),
  measurement('広くて軽い押し板なら、手のひらを使う人は通れました。もう一人は腕を戸まで伸ばしにくく、手元に結んだひもを引く方法を提案しました。押し板とひものどちらが使えるか、二人のやり方で試します。',[
    ['visitor','門を使う人',{palm:'手のひらで押す旅人',cord:'手元のひもを引く旅人'}],
    ['fixture','門に付けるもの',{solid:'固い取っ手だけ',plate:'広い押し板だけ',both:'広い押し板と、低い手元につながるひも'}],
  ],({visitor,fixture})=>{
    const opens=fixture==='both'||(visitor==='palm'&&fixture==='plate');
    return [['自分のやり方で',opens?'門を開けられた':'門を開けられなかった']];
  },[{visitor:'palm',fixture:'solid'},{visitor:'palm',fixture:'plate'},{visitor:'cord',fixture:'plate'},
    {visitor:'cord',fixture:'both'},{visitor:'palm',fixture:'both'}]),
]);

function estimateDeskHours({years,annual}) {
  const outlay=40+6*Number(years);
  const gain=Number(annual)*Number(years);
  return {outlay,gain,balance:gain-outlay,returnRate:Math.round((gain-outlay)/outlay*1000)/10};
}
const period=['years','使う年数',{1:'一年',3:'三年'}];
const estimate=['annual','案内のつど手を止めずに済む見込み',{22:'一年に22時間',14:'一年に14時間'}];
const timeLedger=changingConditions([
  measurement(['旅人が一人で道を確かめられるように案内を直します。工房の仕事にかかる時間は、1年間と3年間でどのくらい変わるでしょうか。','最初に案内を直すのに40時間かかります。','点検に毎年6時間かかります。','道を聞かれて答える時間は、毎年22時間減る見込みです。'],[
    period,
  ],settings=>{
    const {outlay,gain,balance,returnRate}=estimateDeskHours({...settings,annual:22});
    return [['札を作って守る時間',outlay+'時間'],['案内で節約できる時間',gain+'時間'],
      ['節約から作業を引いた差',balance+'時間'],['札にかけた時間に対する差',returnRate+'％']];
  },[{years:1},{years:3}],settings=>{
    const {outlay,gain}=estimateDeskHours({...settings,annual:22});
    return colorGrid([outlay,gain].flatMap((amount,row)=>Array.from({length:14},(_,i)=>i<Math.ceil(amount/5)?(row===0?gold:blue):dark)),
      14,'上が札にかかる時間、下が節約できる時間。一枠は最大五時間。正確な時間は下に表示します。',14);
  }),
  measurement('実際には、一年に14時間しか減らないかもしれません。見込みを変えて三年分を数え直します。道を誰かに聞かずに選べるようになった旅人のことも、別に記録しましょう。',[
    estimate,
  ],settings=>{
    const {outlay,gain,balance}=estimateDeskHours({...settings,years:3});
    return [['札を作って守る時間',outlay+'時間'],['案内で節約できる時間',gain+'時間'],
      ['節約から作業を引いた差',balance+'時間'],['旅人が自分で道を選べるか','どちらの見込みでも自分で選べる']];
  },[{annual:22},{annual:14}]),
]);

const villages={valley:'谷の村',coast:'海辺の村'};
const routeSet={crystal:'水晶の案内だけ',paper:'分かれ道に紙も置く',harbor:'港で、よく使う言葉の紙を無料で配る'};
function followVillageNotice({village,source}) {
  if(village==='valley') {
    if(source==='paper') return '谷底の分かれ道で迂回先を読めた';
    return source==='crystal'?'谷底では水晶が合図を受け取れなかった':'港で配る紙が谷底にはなかった';
  }
  if(source==='harbor') return '荷運びを続ける前に、港で道を確かめられた';
  return source==='paper'?'港で使う言葉の紙がなく、迂回先を読めなかった':'港で水晶を借りる場所と料金が分からなかった';
}
const villageVoices={
  valley:{owners:'水晶が届く家の話だけを聞いた',residents:'水晶の合図が届かない家の人も話せた'},
  coast:{owners:'水晶を持っている人の話だけを聞いた',residents:'港で荷を運ぶ人も、読む言葉や受け取れる場所を話せた'},
};
const voice=['voices','案内を決める話し合い',{owners:'水晶を持つ人だけを呼ぶ',residents:'水晶を持たない人や港で働く人にも声をかける'}];
const notices=['source','旅人が受け取れる案内',routeSet];
const participation=changingConditions([
  measurement('谷の村と海辺の村で、同じ水晶の案内を使おうという話が出ました。村を訪ね、もとの案と、紙を置く場所や言葉を変えた案を試しましょう。',[
    ['village','訪ねる村',villages],notices,
  ],settings=>[['旅人が道を確かめるまで',followVillageNotice(settings)]],
  [{village:'valley',source:'crystal'},{village:'valley',source:'paper'},{village:'coast',source:'paper'},{village:'coast',source:'harbor'}],
  ({village,source})=>colorGrid([village==='valley'?blue:dark,village==='coast'?blue:dark,source!=='crystal'?gold:dark],3,
    '左は谷の村、中央は海辺の村、右は紙の案内。旅人が道を確かめられたかは下に表示します。',22)),
  measurement('村の会合では、水晶を使う人だけが集まっていました。案内が見られなかった人の話を聞けるよう、声をかける相手を変えます。谷と港で、会合にどんな話が届くか比べましょう。',[
    ['village','会合を開く村',villages],voice,
  ],({village,voices})=>[['会合に届いた話',villageVoices[village][voices]]],
  [{village:'valley',voices:'owners'},{village:'valley',voices:'residents'},
    {village:'coast',voices:'owners'},{village:'coast',voices:'residents'}]),
]);

export const workshopGateCommunityExperiments={
  'workshop-question-assumptions-about-who-needs-an-accessible-gate':assumptions,
  'workshop-plan-user-research-and-co-design-a-gate-grip':grip,
  'workshop-calculate-the-cost-and-benefits-of-more-accessible-directions':timeLedger,
  'workshop-compare-rights-settings-and-participation-across-villages':participation,
};
