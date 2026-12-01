import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93];
const formats={voice:'口頭だけで案内する',note:'役割と集合時刻を書いた札を渡す',both:'口頭と書いた札をどちらも用意する'};
function deskVisit({traveler,format,turn='skip'}) {
  const canHear=traveler==='voice'&&format!=='note';
  const canRead=traveler==='paper'&&format!=='voice';
  const canFollow=canHear||canRead;
  return {canFollow,applied:canFollow&&turn==='hold'};
}
const festival=changingConditions([
  measurement('祭りで手伝いを募っています。口頭の説明だけでは役割と集合時刻が分からない、と相談に来た旅人がいます。どんな案内なら、二つともその場で確かめられるでしょうか。',[
    ['format','受付で渡す案内',formats],
  ],({format})=>[
    ['手伝う役割',format==='voice'?'口頭だけで確認できなかった':'札で水くみと分かった'],
    ['集まる時刻',format==='voice'?'口頭だけで確認できなかった':'札で朝の鐘が三つ鳴る頃と分かった'],
  ],[{format:'voice'},{format:'note'}],({format})=>
    colorGrid([format==='voice'?red:blue,format==='voice'?red:blue],2,'左は手伝う役割、右は集まる時刻。分かった内容は下に表示します。',24)),
  measurement('案内を読んでいる間に、受付が次の人を呼んでしまいました。受付の順番を保つやり方を試しましょう。後から、書いた札より口で聞くほうが分かりやすいという旅人も来ます。',[
    ['traveler','受付に来た人',{paper:'書いた札を頼んだ旅人',voice:'口での案内を頼んだ旅人'}],
    ['format','受付で渡す案内',formats],
    ['turn','説明を終える前の順番',{skip:'次の人を呼ぶ',hold:'本人が申し込むまで順番を保つ'}],
  ],settings=>{
    const {canFollow,applied}=deskVisit(settings);
    return [['役割と集合時刻',canFollow?'本人が確かめられた':'本人が確かめられなかった'],
      ['手伝いの申し込み',applied?'本人がその場で申し込めた':canFollow?'次の人が呼ばれて申し込めなかった':'役割と時刻が分からず申し込めなかった']];
  },[{traveler:'paper',format:'note',turn:'skip'},{traveler:'paper',format:'both',turn:'hold'},
    {traveler:'voice',format:'note',turn:'hold'},{traveler:'voice',format:'both',turn:'hold'}]),
]);

const routePacks={
  call:{voice:true,card:false,lit:false},
  cards:{voice:false,card:true,lit:false},
  mix:{voice:true,card:true,lit:true},
};
const weather={clear:'穏やかな昼',wind:'強い風が吹く昼',night:'暗い夜'};
function readPass({pack,weather}) {
  const {voice,card,lit}=routePacks[pack];
  return {heard:voice&&weather!=='wind',read:card&&(weather!=='night'||lit)};
}
const pass=changingConditions([
  measurement('峠の北道が閉まりました。迂回先は川沿いの道です。声、札、灯りを組み合わせて、風の日や夜に、旅人が閉鎖と迂回先を確かめられるか試します。',[
    ['pack','分かれ道の案内',{call:'掛け声だけ',cards:'文字の札だけ',mix:'灯りを添えた文字の札と掛け声'}],
    ['weather','旅人が通るとき',weather],
  ],settings=>{
    const {heard,read}=readPass(settings);
    return [['峠の声',heard?'北道は閉鎖、川沿いへと聞こえた':'内容は聞き取れなかった'],
      ['分かれ道の札',read?'北道は閉鎖、川沿いへと読めた':'内容は読めなかった'],
      ['迂回先',heard||read?'川沿いを選べた':'どこへ行けばよいか分からなかった']];
  },[{pack:'call',weather:'clear'},{pack:'call',weather:'wind'},{pack:'cards',weather:'night'},
    {pack:'mix',weather:'wind'},{pack:'mix',weather:'night'}],settings=>{
    const {heard,read}=readPass(settings);
    return colorGrid([heard?blue:dark,read?blue:dark,heard||read?gold:red],3,
      '左は声、中央は文字の札、右は迂回先まで分かったかを示します。結果は下に表示します。',24);
  }),
  measurement('迂回先を示す札を開く仕掛けを付けます。座った人は高い札まで手が届きません。片手で荷を持つ旅人は、強く何度も押すのが難しそうです。札の位置と開け方を別々に変えましょう。',[
    ['traveler','札を使う人',{seated:'座った人',cargo:'片手で荷を持つ人'}],
    ['height','札を付ける高さ',{high:'立った人の肩の高さ',low:'座った人にも届く高さ'}],
    ['lever','札を開ける方法',{hard:'固い取っ手を二度押す',easy:'幅広い取っ手を軽く一度押す'}],
  ],({traveler,height,lever})=>{
    const reaches=traveler==='cargo'||height==='low';
    const opens=reaches&&(traveler==='seated'||lever==='easy');
    return [['取っ手',reaches?'手が届いた':'手が届かなかった'],['迂回先の札',opens?'川沿いの道が見えた':'開けられなかった']];
  },[{traveler:'seated',height:'high',lever:'easy'},{traveler:'seated',height:'low',lever:'easy'},
    {traveler:'cargo',height:'low',lever:'hard'},{traveler:'cargo',height:'low',lever:'easy'}]),
]);

function readWarning({place,light,sound}) {
  const distinct=light==='words';
  const audible=place==='quiet'&&sound==='speech';
  return {distinct,audible};
}
const gate=changingConditions([
  measurement('門が閉まったので、広場の人に「西門は閉鎖、南門へ」と知らせます。光と鐘の合図では、門が閉まった場所と、次にどこへ行くかまで分かるでしょうか。',[
    ['place','広場の様子',{quiet:'鐘の音が聞こえる',busy:'ざわめきで声も聞こえにくい'}],
    ['light','門のそばの掲示',{color:'赤い印だけ',words:'閉鎖と迂回先を示す大きな文字と矢印'}],
    ['sound','広場で流す音',{bell:'鐘を一回鳴らす',speech:'西門は閉鎖、南門へと伝える'}],
  ],settings=>{
    const {distinct,audible}=readWarning(settings);
    return [['掲示の用件',distinct?'西門は閉鎖、南門へと読めた':'何の印か分からなかった'],
      ['音から分かったこと',audible?'西門は閉鎖、南門へと聞こえた':settings.place==='busy'?'音から用件が分からなかった':'鐘だけでは閉鎖と迂回先が分からなかった']];
  },[{place:'quiet',light:'color',sound:'bell'},{place:'quiet',light:'color',sound:'speech'},
    {place:'busy',light:'color',sound:'speech'},{place:'busy',light:'words',sound:'speech'}],settings=>{
    const {distinct,audible}=readWarning(settings);
    return colorGrid([distinct?blue:red,audible?blue:red],2,'左は掲示、右は音で門の閉鎖と迂回先が分かったかを示します。',24);
  }),
  measurement('手元の札でも門の知らせを開けるようにします。二つの小さな印を同時に押す仕掛けと、一つずつ押せたり大きな取っ手を使えたりする仕掛けを比べましょう。',[
    ['hand','旅人が使う方法',{fingers:'二本の指で押す',bandage:'包帯を巻いた手で一つ押す',key:'札とつながった取っ手で開く'}],
    ['control','手元の札の仕掛け',{small:'小さな印を二つ同時に押す',wide:'大きな印か取っ手を一つ押す'}],
  ],({hand,control})=>{
    const opened=control==='wide'||hand==='fingers';
    return [['手元の札',opened?'開いた':'開かなかった'],
      ['門の知らせ',opened?'西門は閉鎖、南門へ':'まだ見られない']];
  },[{hand:'fingers',control:'small'},{hand:'bandage',control:'small'},{hand:'bandage',control:'wide'},
    {hand:'key',control:'small'},{hand:'key',control:'wide'}]),
]);

export const workshopAccessibleRouteExperiments={
  'workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk':festival,
  'workshop-design-one-route-notice-that-works-in-several-conditions':pass,
  'workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning':gate,
};
