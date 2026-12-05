import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],gold=[224,179,99],blue=[113,171,222],green=[113,177,141],red=[217,111,93];
const models={whole:{build:9,repair:9},parts:{build:12,repair:3}};
function ledger({kind,period}){
  const {build,repair}=models[kind];
  return {build,burn:2*Number(period),replace:period==='4'?repair:0};
}
const lanterns=changingConditions([
  measurement('道しるべに灯りを一つ置きます。作る時、毎年ともす時、壊れて取り替える時の材料と燃料を、同じ目盛りで数えます。灯りごと替える作り方と、壊れた部品だけ替える作り方を、一年と四年で比べます。',
    [['kind','灯りの作り方',{whole:'壊れたら灯り全体を替える',parts:'壊れた部品だけを替える'}],
      ['period','使う年数',{1:'一年',4:'四年の間に一度壊れる'}]],settings=>{
      const {build,burn,replace}=ledger(settings);
      return [['はじめに作る分',build],['ともす分',burn],['取り替える分',replace],['合わせた目盛り',build+burn+replace]];
    },[{kind:'whole',period:1},{kind:'parts',period:1},{kind:'whole',period:4},{kind:'parts',period:4}],settings=>{
      const {build,burn,replace}=ledger(settings);
      const cells=[build,burn,replace].flatMap((amount,row)=>Array.from({length:14},(_,i)=>i<amount?[gold,blue,green][row]:dark));
      return colorGrid(cells,14,'上から作る分、ともす分、取り替える分。一つの枠が一目盛り。',14);
    }),
  measurement('部品を替える灯りが壊れました。部品が小屋にある場合と取り寄せる場合、故障中に紙の案内を立てる場合を比べます。取り外した部品を受け取る係も決めましょう。',
    [['stock','交換する部品',{missing:'取り寄せる',ready:'小屋に取り置く'}],
      ['notice','灯りが直るまで',{none:'予備の案内はない',paper:'分かれ道に紙の案内を出す'}],
      ['return','外した部品',{none:'受け取る係が決まっていない',named:'回収係が小屋で受け取る'}]],settings=>{
      const down=settings.stock==='ready'?1:7;
      return [['灯りを使えない日数',down+'日'],['旅人が案内を読めない日数',(settings.notice==='paper'?0:down)+'日'],
        ['取り外した部品',settings.return==='named'?'回収係へ渡せる':'小屋に置いたままになる']];
    },[{stock:'missing',notice:'none',return:'none'},{stock:'missing',notice:'paper',return:'none'},
      {stock:'ready',notice:'paper',return:'named'}]),
]);

const routeOptions=['design','使う地図',{first:'初めの地図',readable:'光を避けて読める案内を添える',simple:'読める案内と、一つずつ押せる札を用意する'}];
const travelers={
  desk:{glare:false,hands:2,remote:false},
  sunlight:{glare:true,hands:2,remote:false},
  cargo:{glare:false,hands:1,remote:false},
  rain:{glare:false,hands:1,remote:true},
};
const cases=['weather','案内を見る場面',{desk:'案内所の机に置く',sunlight:'光が映る道で開く',cargo:'片手に荷を持って開く',rain:'雨で案内所とつながらない'}];
function findRoute({weather,design,copy}){
  const person=travelers[weather];
  const usesPaper=person.remote&&copy==='paper';
  const canRead=usesPaper||(!person.remote&&(!person.glare||design!=='first'));
  const canChoose=canRead&&(usesPaper||person.hands===2||design==='simple');
  return {canRead,canChoose};
}
function routePicture(settings){
  const {canRead,canChoose}=findRoute(settings);
  return colorGrid([gold,canRead?green:red,canChoose?green:red],3,'左は出発、中央は案内を読むところ、右は迂回路を選ぶところ。',27);
}
const maps=changingConditions([
  measurement('案内所で地図を開くと、すぐ迂回路が分かりました。道路に出ると光が映り、片手で荷を持つ人は二つの札を同時に押せません。読みやすさと押し方を変え、初めから道を選ぶところまで試しましょう。',
    [cases,routeOptions],settings=>{
      const {canRead,canChoose}=findRoute(settings);
      return [['閉鎖と迂回が読めたか',canRead?'読めた':'読めなかった'],
        ['利用できる迂回路を選べたか',canChoose?'選べた':'選べなかった']];
    },[{weather:'desk',design:'first'},{weather:'sunlight',design:'first'},{weather:'sunlight',design:'readable'},
      {weather:'cargo',design:'readable'},{weather:'cargo',design:'simple'}],routePicture),
  measurement('地図が読みやすくなり、片手でも選べるようになりました。今度は案内所との連絡が切れる雨の日に試します。分かれ道に残した紙にも同じ迂回路があれば、旅人は道を選べるでしょうか。',
    [cases,['copy','分かれ道に置くもの',{none:'紙は置かない',paper:'同じ迂回路を載せた紙'}]],settings=>{
      const {canRead,canChoose}=findRoute({...settings,design:'simple'});
      return [['旅人がその場で読めた案内',canRead?settings.weather==='rain'?'分かれ道の紙':'案内所からの地図':'開ける案内がなかった'],
        ['最初から迂回路を選べたか',canChoose?'選べた':'選べなかった']];
    },[{weather:'cargo',copy:'none'},{weather:'rain',copy:'none'},{weather:'rain',copy:'paper'}]),
]);

const noticeFields={
  token:['受け取り番号','窓口'],
  initials:['名前の頭文字','書物の題'],
  full:['名前','住所','書物の題'],
};
function canTransfer({arrival,check,cue}){
  const owner=arrival!=='other';
  const usesSpeech=arrival==='spoken';
  const canFind=!usesSpeech||cue==='both';
  const reissued=arrival==='lost'&&check==='staff'&&canFind;
  const handed=canFind&&(arrival!=='lost'||reissued)&&(check==='number'||owner);
  return {canFind,reissued,handed,correct:handed&&owner};
}
const tokens=changingConditions([
  measurement('書庫で取り置いた書物を渡します。受け取りに必要なのは、呼び出しと窓口です。広場に出す札の書き方を変え、待っている人と通りがかった人に、どこまで分かるか見ましょう。',
    [['notice','広場に掲げる内容',{token:'番号と窓口',initials:'名前の頭文字と書物の題',full:'名前、住所、書物の題'}]],({notice})=>{
      const fields=noticeFields[notice];
      return [['誰でも読める内容',fields.join('、')],['受け取りに要らない内容',fields.filter(field=>!noticeFields.token.includes(field)).join('、')||'なし'],
        ['読者と書物を照らす控え','窓口の担当だけが開く']];
    },[{notice:'token'},{notice:'initials'},{notice:'full'}],({notice})=>
      colorGrid(['受け取り番号','窓口','名前の頭文字','名前','住所','書物の題'].map(field=>
        noticeFields[notice].includes(field)?noticeFields.token.includes(field)?blue:gold:dark),6,'青は受け取りに使う情報、金色は広場で別に読める情報。',22)),
  measurement('受け取り札をなくした人、掲示で番号を見た別の人、声でも呼んでほしい人が来ます。番号だけで渡す場合と、窓口の係が控えと照らす場合で、誰が受け取れるか試します。',
    [['arrival','窓口へ来た人',{lost:'札をなくした本人',other:'番号を見た別の人',spoken:'声でも呼んでほしい本人'}],
      ['check','引き渡し前の確認',{number:'掲示の番号だけ見る',staff:'担当が本人の控えを確認する'}],
      ['cue','窓口の案内',{written:'文字の札だけ',both:'文字に加えて番号を声で呼ぶ'}]],settings=>{
      const {canFind,reissued,handed,correct}=canTransfer(settings);
      return [['窓口の案内',canFind?'受け取れた':'受け取れなかった'],
        ['新しい受け取り札',reissued?'本人を確かめて出した':'出さなかった'],
        ['書物はどこにあるか',correct?'本人が受け取った':handed?'別の人に渡った':'窓口に残った']];
    },[{arrival:'lost',check:'number',cue:'written'},{arrival:'lost',check:'staff',cue:'written'},
      {arrival:'other',check:'number',cue:'written'},{arrival:'other',check:'staff',cue:'written'},
      {arrival:'spoken',check:'staff',cue:'written'},{arrival:'spoken',check:'staff',cue:'both'}]),
]);

export const workshopNoticeImpactExperiments={
  'workshop-include-repair-and-disposal-when-choosing-a-guide-lantern':lanterns,
  'workshop-check-who-can-use-the-guilds-new-trail-map':maps,
  'workshop-keep-a-library-token-useful-without-publishing-reader-records':tokens,
};
