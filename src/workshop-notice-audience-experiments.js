import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {localeTimeFormat} from './locale-time-workshop.js';

const dark=[38,50,63],gold=[227,182,100],blue=[111,170,223],green=[115,180,137],red=[220,110,94];
const eastWest=['zone','知らせを読む場所',{tokyo:'東の町',la:'西の町'}];
const order=['language','札の日付の書き方',{ja:'年、月、日の順',gb:'日、月、年の順',us:'月、日、年の順'}];
function clock({language,zone}){
  const {hour,minute,day}=localeTimeFormat(language,zone).values;
  const h=(Number(hour)%12+Number(minute)/60)*Math.PI/6,m=Number(minute)*Math.PI/30;
  const side=17,axis=(x,y,angle,length)=>{
    const ahead=x*Math.sin(angle)+y*Math.cos(angle);
    return ahead>=0&&ahead<=length&&Math.abs(x*Math.cos(angle)-y*Math.sin(angle))<.6;
  };
  const pixels=Array.from({length:side*side},(_,i)=>{
    const x=i%side-8,y=8-Math.floor(i/side),distance=Math.hypot(x,y);
    if(axis(x,y,m,6))return blue;
    if(axis(x,y,h,4))return gold;
    return Math.abs(distance-7)<.6?green:dark;
  });
  return colorGrid(pixels,side,day+'日の時計。金色は時、青は分。',10);
}
function readDate({order,label}){
  const date=[3,4];
  const [day,month]=label==='named'||order==='dayFirst'?date:[...date].reverse();
  return month+'月'+day+'日';
}
const times=changingConditions([
  measurement('祭りはどの町でも同じ瞬間に始まりますが、知らせを読む町によって時計や日付が違います。東の町と西の町を切り替え、同じ町で札の書き方だけを変えた場合も比べましょう。',
    [eastWest,order],({language,zone})=>{
      const {text,values}=localeTimeFormat(language,zone);
      return [['札に印刷された時刻',text],['その町の日付',Number(values.month)+'月'+Number(values.day)+'日'],
        ['その町の時計',values.hour+':'+values.minute]];
    },[{zone:'tokyo',language:'ja'},{zone:'la',language:'ja'},{zone:'la',language:'gb'},{zone:'la',language:'us'}],clock),
  measurement('西の町の開始日は4月3日です。「03/04/2024」とだけ書いた札を、日から読む人と月から読む人へ渡します。「4月3日」と月が分かる札でも試しましょう。',
    [['label','西の町の日付札',{short:'03/04/2024',named:'4月3日とはっきり書く'}],
      ['order','受け取った人の読み方',{dayFirst:'日、月の順に読む',monthFirst:'月、日の順に読む'}]],settings=>{
      const date=readDate(settings);
      return [['受け取った人が読んだ日',date],['祭りの開始日と一致',date==='4月3日'?'する':'しない']];
    },[{label:'short',order:'dayFirst'},{label:'short',order:'monthFirst'},{label:'named',order:'monthFirst'}]),
]);

const travelers={
  carpenter:{meaning:'荷物を置く所だと思った',wish:'絵のそばに自分が読める言葉があると助かる',route:'荷物を置きに行く'},
  riverside:{meaning:'ここから引き返せという印だと思った',wish:'戻るだけでなく、どの道が通れるか知りたい',route:'来た道を引き返す'},
  keeper:{meaning:'昔からここでは閉鎖の印に使う',wish:'初めて通る人が読めるか確かめたい',route:'東の道へ回る'},
};
const readers=['person','札を見る人',{carpenter:'木工の旅人',riverside:'川沿いから来た旅人',keeper:'門番'}];
function signResult({person,sign}){
  if(sign==='explained')return '東の道へ回る';
  return travelers[person].route;
}
const signs=changingConditions([
  measurement('同じ印を木工の旅人、川沿いから来た旅人、門番に見せました。何の印だと思ったか、どう書いてあると助かるかを、一人ずつ尋ねましょう。',
    [readers],({person})=>[['最初に思った意味',travelers[person].meaning],['本人の言葉',travelers[person].wish]],
    [{person:'carpenter'},{person:'riverside'},{person:'keeper'}],({person})=>
      colorGrid(Object.keys(travelers).map(key=>key===person?blue:dark),3,'左から木工の旅人、川沿いの旅人、門番。明るい欄は今話を聞いた人。',24)),
  measurement('この門は閉じていて、東の道から回れます。印だけを見せる場合と、本人が読む言葉で閉鎖と迂回先を書き添えた場合で、二人の旅人が実際にどちらへ向かうか比べます。',
    [readers,['sign','閉鎖を伝える札',{alone:'今までの印だけ',explained:'印と、閉鎖・迂回先を伝える言葉'}]],settings=>{
      const route=signResult(settings);
      return [['旅人が選んだ行動',route],['案内が知らせたい行動',route==='東の道へ回る'?'選べた':'選べなかった']];
    },[{person:'carpenter',sign:'alone'},{person:'riverside',sign:'alone'},{person:'carpenter',sign:'explained'},{person:'riverside',sign:'explained'}]),
]);

const guests=[
  ...Array.from({length:5},()=>({visit:'day',entry:'stairs',readsColor:true})),
  {visit:'night',entry:'stairs',readsColor:true},
  {visit:'day',entry:'ground',readsColor:true},
  {visit:'night',entry:'ground',readsColor:false},
];
function sample(recruit){
  if(recruit==='early')return guests.filter(person=>person.visit==='day'&&person.entry==='stairs');
  if(recruit==='many')return [...sample('early'),...sample('early')];
  return guests;
}
function outcome(person,design){
  return design==='accessible'||(design==='separate'?person.entry==='stairs':person.entry==='stairs'&&person.visit==='day'&&person.readsColor);
}
const sampling=changingConditions([
  measurement('西門の階段を上がった所で、昼に五人へ案内を試してもらいました。同じ場所で人数だけ増やす場合と、夜や段差を避ける入口で声をかける場合で、今の案内の何が分かるか調べましょう。',
    [['recruit','話を聞く場所と時刻',{early:'昼、階段の上の五人',many:'昼、同じ場所で十人',broader:'昼と夜、二つの入口'}]],({recruit})=>{
      const people=sample(recruit);
      return [['試した人',people.length+'人'],['通れる道を選べた人',people.filter(person=>outcome(person,'color')).length+'人'],
        ['夜に試した人',people.filter(person=>person.visit==='night').length+'人'],
        ['階段を使わない入口で試した人',people.filter(person=>person.entry==='ground').length+'人']];
    },[{recruit:'early'},{recruit:'many'},{recruit:'broader'}],({recruit})=>{
      const people=sample(recruit);
      return colorGrid(people.map(person=>outcome(person,'color')?green:red),Math.min(people.length,5),'緑は通れる道を選べた人。赤は案内を見られなかったか、道を選べなかった人。',20);
    }),
  measurement('昼と夜に、二つの入口で試します。階段の先に色だけで示す札、階段の手前では閉鎖だけ聞ける案内、どちらの入口でも閉鎖と迂回先が分かる案内で、同じ道を選べるか確かめます。',
    [['design','案内の出し方',{color:'階段の先で色だけを見せる',separate:'階段の先は文字、手前では閉鎖だけ知らせる',accessible:'各入口で閉鎖と迂回先を言葉と線で示す'}]],({design})=>{
      const passed=guests.filter(person=>outcome(person,design)).length;
      return [['同じ迂回先を選べた人',passed+' / '+guests.length+'人'],
        ['次に会って確かめること',design==='accessible'?'別の人にも、必要な案内が届くか':'残った人はどこで迂回先を知れるか']];
    },[{design:'color'},{design:'separate'},{design:'accessible'}]),
]);

export const workshopNoticeAudienceExperiments={
  'workshop-set-a-festival-time-and-format-it-for-each-reader':times,
  'workshop-check-what-a-route-symbol-means-to-each-traveler':signs,
  'workshop-review-a-small-sample-and-design-route-information-for-more-people':sampling,
};
