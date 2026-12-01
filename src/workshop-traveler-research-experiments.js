import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const ink=[41,51,64],gold=[224,178,91],green=[118,181,133],blue=[111,171,224],red=[218,111,94];
const blocks=(colors,caption)=>colorGrid(colors,colors.length,caption,27);
const editions={
  old:{label:'朝の札',departure:'7時'}, latest:{label:'夕方に直した札',departure:'8時'},
};
const stations={
  shop:{live:true,distant:false,edition:'latest'},
  bridge:{live:false,distant:false,edition:'old'},
  entrance:{live:false,distant:true,edition:'latest'},
};
function readNotice({station,notice}){
  const location=stations[station];
  if(notice==='connected'&&!location.live)return {edition:null,reason:'工房とつながらない'};
  if(notice==='small'&&location.distant)return {edition:null,reason:'手前からは文字が読めない'};
  return {edition:editions[notice==='updated'||location.live?'latest':location.edition],reason:'札が読めた'};
}
const needs=changingConditions([
  measurement('リラは工房で、夜の便が7時から8時に変わった案内を読めました。橋では工房との連絡が途切れ、入口では荷物を持っていて掲示に近づけません。同じ案内を別の場所で読むとどうなるか試しましょう。',
    [['station','案内を見る場所',{shop:'工房の机',bridge:'橋のたもと',entrance:'入口の少し離れた所'}],
      ['notice','読む案内',{connected:'工房に聞いて出す案内',small:'小さな控えの札',updated:'大きく書いた新しい札'}]],settings=>{
      const {edition,reason}=readNotice(settings);
      return [['ここで起きたこと',reason],['旅人が読めた時刻',edition?.departure??'分からない'],['札を直した時',edition?.label??'分からない']];
    },[{station:'shop',notice:'connected'},{station:'bridge',notice:'connected'},{station:'bridge',notice:'small'},
      {station:'bridge',notice:'updated'},{station:'entrance',notice:'small'},{station:'entrance',notice:'updated'}],settings=>{
      const {edition}=readNotice(settings);
      return blocks([edition?green:red,edition===editions.latest?blue:ink],'左は案内を読めたか、右の青は新しい時刻が読めた印。');
    }),
  measurement('次は、工房の帳面に載せた変更を橋と入口にも伝えます。二枚を別々に書くとき、片方だけ書き直せなかったらどうなるでしょう。元になる札を一枚にして、掲示した時も確かめる方法と比べます。',
    [['plan','二か所の案内の直し方',{separate:'二人が別々に書く',shared:'工房の変更札を写して配る'}],
      ['delivery','橋への配り方',{all:'二か所とも配れた',late:'橋にはまだ配れていない'}]],({plan,delivery})=>{
      const records=['latest',delivery==='late'?'old':'latest'].map(key=>editions[key]);
      const disagrees=records[0]!==records[1];
      return [['入口で読める時刻',records[0].departure],['橋で読める時刻',records[1].departure],
        ['時刻を書き直す帳面',plan==='shared'?'1冊':'2冊'],
        ['旅人が違いに気付けるか',plan==='shared'&&disagrees?'掲示した時を見て古いと分かる':disagrees?'どちらが新しいか札では分からない':'同じ時刻を読める']];
    },[{plan:'separate',delivery:'late'},{plan:'shared',delivery:'late'},{plan:'shared',delivery:'all'}]),
]);

function walkPrototype({layout,help,task}){
  const actions=[];
  const ask=step=>actions.push(step);
  if(layout==='hidden'&&help==='off')return {actions:['便を確かめず道を選んだ'],success:false,independent:false};
  ask('便の時刻を見つけた');
  if(task==='back'&&layout==='changed')return {actions:[...actions,'元の案内に戻る札が見当たらない'],success:false,independent:false};
  ask(task==='back'?'元の案内に戻った':'時刻に合う道を選んだ');
  return {actions,success:true,independent:help==='off'};
}
const layoutField=['layout','案内の試作',{hidden:'便の時刻が折り込まれている',changed:'便の時刻が道より先に見える',revised:'時刻と戻る札を見せる'}];
const routePrototype=changingConditions([
  measurement('試作の案内で、次の便を調べてから道を選ぶよう旅人に頼みます。初めの紙の札と、時刻が先に見える札を試します。係が手順を教えた場合も、同じように評価できるでしょうか。',
    [layoutField,['help','係の案内',{off:'頼みたいことだけ伝える',on:'時刻の札を開くよう教える'}]],settings=>{
      const {actions,success,independent}=walkPrototype(settings);
      return [['目の前で起きたこと',actions.join(' → ')],['目的を果たせたか',success?'できた':'できなかった'],
        ['手助けなしでできたか',settings.help==='on'?'確かめられなかった':independent?'できた':'できなかった']];
    },[{layout:'hidden',help:'off'},{layout:'hidden',help:'on'},{layout:'changed',help:'off'}],settings=>{
      const {success,independent}=walkPrototype(settings);
      return blocks([success?green:red,independent?blue:ink],'左は目的の達成。右の青は係が手順を教えずにできた印。');
    }),
  measurement('時刻を先に見せる修正をしました。道を選ぶ作業を、もう一度試しましょう。時刻を読んで元の案内へ戻る作業も頼み、戻る札を置き直したらどう変わるか確かめます。',
    [layoutField,['task','頼んだ作業',{route:'便を調べて道を選ぶ',back:'便を調べて元の案内に戻る'}]],settings=>{
      const {actions,success}=walkPrototype({...settings,help:'off'});
      return [['試作で起きたこと',actions.join(' → ')],['次に帳面へ残すこと',
        success?'この作業でできたことと、試した札の版':'どの作業で止まり、どの札を直すか']];
    },[{layout:'changed',task:'route'},{layout:'changed',task:'back'},{layout:'revised',task:'back'}]),
]);

const interview={
  leading:{answer:'うん、便利だと思うよ。',detail:false},
  broad:{answer:'だいたい読めたよ。',detail:false},
  event:{answer:'橋のそばで便の変更を探しました。札を開こうとしたけれど、工房との連絡が切れていました。',detail:true},
};
const trace={
  talk:{scope:'最近の出来事と本人が話した理由',finding:'旅人は札を開く場所が分からなかったと話した'},
  watch:{scope:'その場で見た行動と周りの状況',finding:'旅人は開く札を押し、返事が来るのを待っていた'},
  ask:{scope:'質問に答えた人のうち何人か',finding:'答えた10人のうち4人が変更を見られなかった'},
};
const questions=['question','旅人に聞く言葉',{
  leading:'新しい案内は前より便利でしたか',
  broad:'案内はどうでしたか',
  event:'最後に便の変更を探したのはどこで、何をしましたか',
}];
const research=changingConditions([
  measurement('答えを記録することを伝え、旅人の了承を得ました。どんな言葉で尋ねると、案内を使った場所や実際の動きまで聞けるでしょうか。質問を変えて、返ってきた話から分かることを比べます。',
    [questions],({question})=>{
      const {answer,detail}=interview[question];
      return [['旅人の返事',answer],['場所と行動',detail?'どちらも聞けた':'どちらもまだ分からない']];
    },[{question:'leading'},{question:'broad'},{question:'event'}],({question})=>
      blocks([gold,interview[question].detail?blue:ink],'左は返事を聞いた印。右の青は場所と行動を聞けた印。')),
  measurement('便の変更を見られなかった理由を、聞き取り、現場での見守り、答えを集める質問札で調べます。数字だけで分からないことや、旅人の話と見守りの記録が食い違う所を見つけましょう。',
    [['method','調べ方',{talk:'最近の使い方を一人に聞く',watch:'橋で案内を使う所を見る',ask:'数人へ質問札を配る'}]],({method})=>{
      const {scope,finding}=trace[method];
      return [['調べられた範囲',scope],['残った記録',finding],
        ['次に確かめたいこと',method==='ask'?'答えなかった人や、ほかの場所の人にも聞く':'本人と実際に使った案内を見て、どの札だったか確かめ直す']];
    },[{method:'talk'},{method:'watch'},{method:'ask'}]),
]);

export const workshopTravelerResearchExperiments={
  'workshop-learn-what-travelers-need-before-replacing-their-route-notices':needs,
  'workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change':routePrototype,
  'workshop-choose-interviews-observation-or-surveys-for-three-different-questions':research,
};
