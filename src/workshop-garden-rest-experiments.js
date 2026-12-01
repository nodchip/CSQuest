import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93];
const perspectives={
  traveler:'荷を運ぶ旅人',
  neighbor:'庭の隣に住む人',
  gardener:'門の札を受け持つ庭師',
};
const concerns={
  traveler:'荷を早く届けたい。夜は足元が見える道を通りたい。',
  neighbor:'地図は使わない。夜は窓のそばを大勢が通ると眠れない。',
  gardener:'道が閉まったら案内を直したい。二か所の札が食い違うと困る。',
};
function walkGarden({plan,time,gate,board}) {
  const through=plan==='garden'||(plan==='timed'&&time==='day');
  const corrected=gate==='closed'&&board==='both'&&through;
  const walkedGarden=through&&!corrected&&gate==='open';
  const turnedBack=through&&!corrected&&gate==='closed';
  return {walkedGarden,turnedBack,dark:walkedGarden&&time==='night',minutes:turnedBack?12:walkedGarden?5:8};
}

const garden=changingConditions([
  measurement('庭を抜ける道を、旅人の地図に載せようという話が出ました。旅人、庭の隣に住む人、門の札の庭師を訪ね、それぞれ何に困るか聞きましょう。',[
    ['person','訪ねる相手',perspectives],
  ],({person})=>[['聞いた話',concerns[person]]],
  Object.keys(perspectives).map(person=>({person})),({person})=>
    colorGrid(Object.keys(perspectives).map(key=>key===person?gold:dark),3,'左から旅人、庭の隣に住む人、庭師。聞いた話は下に表示します。',24)),
  measurement('庭を通れば5分、大通りは8分です。夜は庭の足元が暗く、近くの家には足音が届きます。門が閉まっているのに近道へ向かうと、引き返す分だけ4分かかります。通る時刻と案内を変えて歩いてみましょう。',[
    ['plan','地図が勧める道',{garden:'いつも庭の道',street:'いつも大通り',timed:'昼は庭の道、夜は大通り'}],
    ['time','出発する時刻',{day:'昼',night:'夜'}],
    ['gate','庭の門',{open:'開いている',closed:'手入れで閉まっている'}],
    ['board','門を閉じたことを知らせる先',{gate:'門の札だけ',both:'門の札と分かれ道の地図'}],
  ],settings=>{
    const walk=walkGarden(settings);
    return [['目的地まで',walk.minutes+'分'],['足元',walk.dark?'庭の暗いところを通った':'通った道の足元が見えた'],
      ['隣の家に夜の足音',walk.dark?'届いた':'届かなかった'],
      ['閉まった門で引き返したか',walk.turnedBack?'引き返した':'引き返さなかった']];
  },[{plan:'garden',time:'day',gate:'open'},{plan:'garden',time:'night',gate:'open'},
    {plan:'timed',time:'night',gate:'open'},{plan:'timed',time:'day',gate:'closed',board:'gate'},
    {plan:'timed',time:'day',gate:'closed',board:'both'}],settings=>{
    const walk=walkGarden(settings);
    const gardenPath=walk.turnedBack?red:walk.walkedGarden?walk.dark?gold:blue:dark;
    const streetPath=walk.walkedGarden?dark:blue;
    return colorGrid([blue,gardenPath,gardenPath,walk.walkedGarden?blue:dark,
      blue,streetPath,streetPath,walk.walkedGarden?dark:blue],4,
    '上は庭を抜ける道、下は大通り。青は歩けた道、金は夜に通った庭、赤は引き返した庭。',22);
  }),
]);

const notice=['notice','休憩を勧める札',{clear:'休むか、仕事を続けるか書いてある',bundled:'「続ける」の端に見回りの登録が書いてある',forced:'休むまで札を閉じられない'}];
function readRestNotice({notice,action}) {
  const resting=action==='rest';
  const blocked=notice==='forced'&&!resting;
  const subscribed=notice==='bundled'&&action==='continue';
  return [['次にすること',resting?'休憩に入る':blocked?'札が残り、仕事に戻れない':'仕事に戻る'],
    ['見回りの知らせ',subscribed?'新しく届くようになった':'登録されなかった']];
}
const shiftGroups=[
  {count:8,rest:'first',frustrated:'never'},
  {count:4,rest:'second',frustrated:'second'},
  {count:3,rest:'never',frustrated:'second'},
  {count:2,rest:'never',frustrated:'first'},
  {count:3,rest:'never',frustrated:'never'},
];
function shiftCount(outcome,repeat) {
  return shiftGroups.reduce((sum,group)=>sum+
    (group[outcome]==='first'||(group[outcome]==='second'&&repeat==='repeat')?group.count:0),0);
}
const rest=changingConditions([
  measurement('工房の見習いが、手を止めた頃に休憩を知らせる札を作りました。違う書き方の札で「続ける」を押すと、何が起きるか試してみましょう。',[
    notice,['action','札で選ぶこと',{continue:'仕事を続ける',rest:'今は休む'}],
  ],readRestNotice,[{notice:'clear',action:'continue'},{notice:'bundled',action:'continue'},
    {notice:'forced',action:'continue'},{notice:'forced',action:'rest'}],settings=>
    colorGrid(readRestNotice(settings).map(([,value])=>value.includes('戻れない')||value.includes('届くよう')?red:blue),2,
      '左は休憩のあとの行き先、右は見回りの知らせ。結果は下に表示します。',26)),
  measurement('今日は札を出さないでほしい、と見習いに頼まれました。「今は続ける」と「札をしばらく止める」が一緒だと、あとで困ることはあるでしょうか。次の作業で札が出るか、また出したいときに戻せるか確かめます。',[
    ['switch','明日以降の札を止める方法',{no:'仕事を続ける札だけ',permanent:'今後もずっと止める札',toggle:'止める札と、また出す札'}],
    ['request','今回すること',{skip:'今の札だけ閉じる',stop:'明日以降の札を止めたい',resume:'止めた札をまた出したい'}],
  ],({switch:setting,request})=>{
    const stopped=request==='stop'&&setting!=='no'||request==='resume'&&setting!=='toggle';
    return [['この願いをかなえられたか',request==='skip'||request==='stop'&&setting!=='no'||request==='resume'&&setting==='toggle'?'かなえられた':'できる札がなかった'],
      ['次の作業で休憩の札',stopped?'出ない':'出る']];
  },[{switch:'no',request:'stop'},{switch:'permanent',request:'resume'},{switch:'toggle',request:'stop'},
    {switch:'toggle',request:'resume'}]),
  measurement('二十人の見習いに札を試してもらいます。札を閉じた人にもう一度見せる方法もあります。何人が休んだかと、何人が仕事の邪魔になったと答えたかを、別々に数えましょう。',[
    ['repeat','休憩を勧める回数',{once:'一度だけ',repeat:'閉じても作業中にまた出す'}],
  ],({repeat})=>[['休憩に入った人',shiftCount('rest',repeat)+'人'],
    ['仕事の邪魔になったと答えた人',shiftCount('frustrated',repeat)+'人']], [{repeat:'once'},{repeat:'repeat'}]),
]);

export const workshopGardenRestExperiments={
  'workshop-map-direct-and-indirect-stakeholders-around-a-garden-route':garden,
  'workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse':rest,
};
