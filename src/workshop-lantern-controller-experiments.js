import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const legend={lit:'点いた',out:'消えたまま',unread:'読めない'};
function lanterns(values,caption){
  return picture(caption,ctx=>{
    const w=274/values.length;
    for(const [i,value] of values.entries()){
      const x=23+i*w;
      ctx.fillStyle='#d6ddce';
      ctx.fillRect(x+3,30,w-6,93);
      ctx.fillStyle=value==='lit'?'#e7aa39':value==='unread'?'#aa634b':'#657c6b';
      ctx.beginPath();
      ctx.arc(x+w/2,67,16,0,2*Math.PI);
      ctx.fill();
      ctx.textAlign='center';
      ctx.fillStyle='#284439';
      ctx.fillText(legend[value],x+w/2,107,w-9);
    }
    ctx.fillText(caption,160,149,294);
  });
}
const parts=[
  ['clock','時を刻む部品',{connected:'つなぐ',removed:'外す'}],
  ['output','灯りへ知らせる部品',{connected:'つなぐ',removed:'外す'}],
  ['instructions','手順を置く場所',{ledger:'電源を落としても残る帳面',desk:'電源を落とすと空になる台'}],
];
function runClock(row,instructionsPresent=true){
  const frames=[{tick:0,light:false},{tick:1,light:false},{tick:2,light:true},{tick:3,light:true}];
  let state='out';
  return frames.map(({tick,light})=>{
    if(instructionsPresent&&row.clock==='connected'&&row.output==='connected'&&tick%2===0)state=light?'lit':'out';
    return state;
  });
}
const assemble=measurement('灯りは電源を入れると消えた状態から始まります。時計が二拍ごとに合図し、合図を受けた仕掛けが灯りに知らせます。部品を外したときと、電源を切って入れ直したときを確かめよう。',
  parts,
  row=>{
    const states=runClock(row);
    const saved=row.instructions==='ledger';
    const restarted=runClock(row,saved);
    const restart=saved?'帳面に手順が残り、消えた状態からやり直す':'台から手順が消え、点ける時刻が分からない';
    return [['起動した直後',legend[states[0]]],['1拍後',legend[states[1]]],['2拍後',legend[states[2]]],
      ['知らせが灯りに届くか',row.output==='connected'?'つながっている':'灯りへのつなぎ目が外れている'],
      ['電源を入れ直したとき',restart],['電源を入れ直して2拍後',legend[restarted[2]]]];
  },
  [{clock:'connected',output:'connected',instructions:'ledger'},{clock:'removed',output:'connected',instructions:'ledger'},
    {clock:'connected',output:'removed',instructions:'ledger'},{clock:'connected',output:'connected',instructions:'desk'}],
  row=>lanterns(runClock(row),'起動した直後から、拍ごとの灯り'));
const trial=measurement('準備した手順を、机の見本と、工房の灯りをまねた道具で試そう。仕掛けに収まっても、灯りにつなぐ場所や返事の早さで結果は変わります。つなぎ違いと遅れを一つずつ試してね。',
  [['layout','手順の置き方',{small:'6枠使う',large:'10枠使う'}],
    ['place','試す場所',{desk:'机の見本',fixture:'工房の道具の模型'}],
    ['lead','灯りへのつなぎ目',{correct:'灯りにつなぐ',wrong:'別の口につなぐ'}],
    ['delay','知らせが届くまで',{early:'すぐ',late:'2拍遅れる'}]],
  row=>{
    const used=row.layout==='small'?6:10;
    const fits=used<=8;
    const simulated=row.place==='desk';
    const seen=simulated||row.lead==='correct';
    const tick=2+(!simulated&&row.delay==='late'?2:0);
    const outcome=!fits?'仕掛けが収まらないので試せない':!seen?'知らせが灯りに届かなかった':
      tick>3?'灯りが点いたが約束の3拍を過ぎた':'約束の3拍までに点いた';
    return [['使う場所',used+' / 8枠'],['灯りが点くまで',fits&&seen?tick+'拍':'点かなかった'],['結果',outcome]];
  },
  [{layout:'small',place:'desk',lead:'correct',delay:'early'},{layout:'large',place:'desk',lead:'correct',delay:'early'},
    {layout:'small',place:'fixture',lead:'wrong',delay:'early'},{layout:'small',place:'fixture',lead:'correct',delay:'late'},
    {layout:'small',place:'fixture',lead:'correct',delay:'early'}]);
const clock=changingConditions([assemble,trial]);

const readings={
  normal:{name:'いつもの測り札',fine:2500,age:0},
  below:{name:'境目の少し手前',fine:1999,age:0},
  limit:{name:'境目ぴったり',fine:2000,age:0},
  zero:{name:'0の測り札',fine:0,age:0},
  missing:{name:'札が来ない',fine:null,age:0},
  old:{name:'3拍前の札',fine:2500,age:3},
};
const readingOptions=Object.fromEntries(Object.entries(readings).map(([id,row])=>[id,row.name]));
function light(row){
  const {fine,age}=readings[row.input];
  if((fine===null||age>2)&&row.missing==='keep')return {value:null,state:'unread'};
  const value=(fine??0)/(row.convert==='convert'?1000:1);
  return {value,state:value>=2?'lit':'out'};
}
function lightReading(row){
  const {fine,age}=readings[row.input];
  const {value,state}=light(row);
  return [['測り札',fine===null?'届いていない':fine+'（細かい目盛り、'+age+'拍前）'],
    ['灯りに渡った値',value===null?'まだ調べられない':value+'（大きな目盛り）'],
    ['灯り',legend[state]]];
}
const scale=measurement('測る札の細かい目盛りは、1,000で大きな目盛りの1になります。灯りは大きな目盛りが2以上になると点きます。札の数をそのまま渡す場合と、目盛りをそろえる場合を比べよう。',
  [['input','届く測り札',{normal:readingOptions.normal,below:readingOptions.below,limit:readingOptions.limit}],
    ['convert','灯りに渡すとき',{raw:'札に書かれた数のまま渡す',convert:'大きな目盛りにそろえる'}]],
  lightReading,
  [{input:'normal',convert:'raw'},{input:'normal',convert:'convert'},{input:'below',convert:'raw'},
    {input:'below',convert:'convert'},{input:'limit',convert:'convert'}],
  row=>lanterns([light(row).state],light(row).value+' 大きな目盛り → '+legend[light(row).state]));
const gaps=measurement('目盛りをそろえたあと、値が0の札、札が届かない場合、3拍前の札を比べます。使ってよいのは2拍前までの札です。届かない札を0として扱う場合と、読めないことを知らせる場合も試そう。',
  [['input','届く測り札',{zero:readingOptions.zero,missing:readingOptions.missing,old:readingOptions.old}],
    ['missing','読み取れないとき',{zero:'届かない札は0として渡す',keep:'札がないか古いと伝える'}]],
  row=>lightReading({...row,convert:'convert'}),
  [{input:'zero',missing:'keep'},{input:'missing',missing:'zero'},{input:'missing',missing:'keep'},{input:'old',missing:'keep'}]);
const repair=changingConditions([scale,gaps]);

export const workshopLanternControllerExperiments={
  'workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output':clock,
  'workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value':repair,
};
