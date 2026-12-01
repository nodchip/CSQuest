import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[36,48,64],gold=[223,180,100],blue=[108,169,223],red=[220,113,94],green=[115,181,135];
const cards=(values,caption)=>colorGrid(values,values.length,caption,27);
function gateTest({notice,weather}){
  const readable=notice==='covered'||(notice==='paper'&&weather==='dry');
  const east=readable;
  return {readable,east,minutes:east?6:14};
}
const needs=changingConditions([
  measurement('日が暮れる前に荷を届けたいと、配達人から頼まれました。今日は西門が閉じています。どちらの門が通れるか、晴れた日と、雨で荷物を抱えた日に、手元の地図と分かれ道の札で確かめます。門まで歩けるのは残り10分です。',
    [['notice','配達人が読む案内',{paper:'折りたたんだ地図',covered:'分かれ道の屋根付きの札'}],
      ['weather','分かれ道での様子',{dry:'晴れ、荷を下ろして地図を開ける',rain:'雨、荷を抱えて地図を開けない'}]],settings=>{
      const {readable,east,minutes}=gateTest(settings);
      return [['先に分かったこと',readable?'西門は閉まり、東門は通れる':'分かれ道では門の開閉が分からない'],
        ['配達人が選んだ道',east?'東門へ向かう':'西門まで行ってから東門へ回る'],
        ['東門に着くまで',minutes+'分'],['日暮れまでに着いたか',minutes<=10?'着いた':'間に合わなかった']];
    },[{notice:'paper',weather:'dry'},{notice:'paper',weather:'rain'},{notice:'covered',weather:'rain'}],settings=>{
      const {east,minutes}=gateTest(settings);
      return cards([gold,east?dark:red,minutes<=10?green:blue],'左は分かれ道、中央は閉じた西門、右は東門。赤い欄が光ると、西門まで行って引き返しました。');
    }),
  measurement('門番は、西門が閉じたことを、東門の札を読む人にも知らせたいそうです。一度書き替えたあと、西門と東門で何が読めるか確かめましょう。札が片方に届かなかった場合も試します。',
    [['method','門番の書き方',{separate:'西門の札だけ書き替える',shared:'新しい札を一度書いて両方へ渡す'}],
      ['arrival','東門に新しい札を配れたか',{yes:'届いた',no:'途中で止まった'}]],({method,arrival})=>{
      const updated=method==='shared'&&arrival==='yes';
      return [['門番が書き替えた回数','1回'],['西門で読めたこと','西門は閉まった'],
        ['東門で読めたこと',updated?'西門は閉まった':'西門は通れるという古い札'],
        ['二か所の札を照合',updated?'同じ知らせ':'食い違った']];
    },[{method:'separate',arrival:'yes'},{method:'shared',arrival:'no'},{method:'shared',arrival:'yes'}]),
]);

const weather=['weather','道の条件',{rain:'雨で工房とつながらない',dark:'日暮れで暗い',clear:'明るく工房とつながる'}];
const notices=['notice','分かれ道の案内',{none:'掲示がない',plain:'紙の掲示',lit:'そばに灯りがある掲示'}];
function followRoute({weather,notice}){
  const connected=weather==='clear';
  const readable=connected||notice==='lit'||(notice==='plain'&&weather!=='dark');
  const history=['出発前にいつもの道を地図で見る'];
  if(readable)history.push('分かれ道で閉鎖を知る','迂回路を通る');
  else history.push('分かれ道で閉鎖を知らずに進む','閉鎖を見て引き返す','山小屋の紙を読む','迂回路を通る');
  return {history,connected,readable,extra:readable?0:8};
}
const detour=changingConditions([
  measurement('旅人は出発前、地図でいつもの道を見て山へ向かいました。そのあと道が閉じました。雨で工房と連絡がつかないとき、分かれ道の札がある場合とない場合で、旅人がどこで閉鎖を知るかたどります。',
    [weather,notices],settings=>{
      const {history,extra}=followRoute(settings);
      return [['旅人の足取り',history.join(' → ')],['引き返しで増えた時間',extra+'分']];
    },[{weather:'rain',notice:'none'},{weather:'rain',notice:'plain'},{weather:'clear',notice:'none'}],settings=>{
      const {readable,connected}=followRoute(settings);
      return cards([gold,connected?blue:dark,readable?green:red,readable?dark:gold],'左から出発、工房との連絡、分かれ道、山小屋。赤は分かれ道で閉鎖を知れなかった印。');
    }),
  measurement('雨で工房と連絡できない日に読めた掲示が、日暮れにも読めるとは限りません。暗い分かれ道に同じ掲示を置き、灯りを添える場合も試して、帳面に確かめた範囲を残しましょう。',
    [weather,notices],settings=>{
      const {extra,connected,readable}=followRoute(settings);
      return [['工房との連絡',connected?'つながる':'途切れている'],['分かれ道で閉鎖を知れたか',readable?'知れた':'知らなかった'],
        ['帳面に残すこと',readable?'この条件では引き返さずに進めた':'この条件では知らせを得る場所を見直す'],
        ['引き返しで増えた時間',extra+'分']];
    },[{weather:'rain',notice:'plain'},{weather:'dark',notice:'plain'},{weather:'dark',notice:'lit'}]),
]);

const agendas={
  room:{early:false,access:false},
  call:{early:false,access:true},
  shared:{early:true,access:true},
};
const participants=[
  {name:'地図係',arrives:0,canMeet:()=>true,proposal:'分かれ道にも札を置く'},
  {name:'山の担当',arrives:2,canMeet:()=>false,proposal:'道が凍った時刻も添える'},
  {name:'道を使う人',arrives:1,canMeet:agenda=>agenda.access,proposal:'段差のない道も示す'},
];
function decide({agenda,close,signal}){
  const format=agendas[agenda],deadline=close==='later'?2:0;
  return participants.map(person=>{
    const canSend=format.early?person.arrives<=deadline:person.canMeet(format);
    const heard=canSend&&(signal!=='gesture'||person.name==='地図係');
    return {...person,heard};
  });
}
const agendasField=['agenda','相談の開き方',{room:'段差のある部屋で集まる',call:'段差のない部屋から同じ時刻に呼ぶ',shared:'前もって同じ書き付けを配る'}];
const decision=changingConditions([
  measurement('冬の門の案内を、地図係、山の担当、道を使う人と決めます。山では会議の時刻に連絡が届かず、道を使う人は段差のある部屋へ入れません。相談の開き方を変え、決める前に誰の意見まで届くか試しましょう。',
    [agendasField,['close','意見を待つ期限',{now:'集まった時に決める',later:'翌日まで意見を受け取る'}]],settings=>{
      const heard=decide(settings).filter(person=>person.heard);
      return [['決める前に意見が届いた人',heard.map(person=>person.name).join('、')],
        ['受け取った意見',heard.map(person=>person.proposal).join('、')]];
    },[{agenda:'room',close:'now'},{agenda:'call',close:'now'},{agenda:'shared',close:'later'}],settings=>
      cards(decide(settings).map(person=>person.heard?green:red), '左から地図係、山の担当、道を使う人。緑は決まる前に意見が届いた人。')),
  measurement('みんなに書き付けを配りました。遠くの人もいるので、映した身ぶりだけで発言順を知らせる場合と、係が文字で順番と決まったことを返す場合を比べます。意見を待たず、先に決めてしまった場合も試しましょう。',
    [['signal','順番と返事の伝え方',{gesture:'会場に映す身ぶりだけ',written:'係が順番と決定を書き付けて返す'}],
      ['close','意見を待つ期限',{now:'集まった時に決める',later:'翌日まで意見を受け取る'}]],settings=>{
      const heard=decide({agenda:'shared',...settings}).filter(person=>person.heard);
      return [['決める前に受け取れた意見',heard.length+' / 3人'],
        ['あとから確認できる記録',settings.signal==='written'?'発言順と、係が返した決定':'発言順と決定の書き付けは残らない']];
    },[{signal:'gesture',close:'later'},{signal:'written',close:'now'},{signal:'written',close:'later'}]),
]);

export const workshopGateJourneyExperiments={
  'workshop-turn-two-needs-into-user-stories-and-check-them':needs,
  'workshop-trace-a-travelers-journey-through-a-route-closure':detour,
  'workshop-include-distant-and-present-members-in-a-gate-decision':decision,
};
