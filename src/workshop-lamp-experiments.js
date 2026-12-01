import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const round=n=>Number(n.toFixed(3));
const clamp=(n,low,high)=>Math.min(high,Math.max(low,n));
const readLevel=voltage=>Math.round(clamp(voltage/3.3,0,1)*1023);
const level=(reading,low,high)=>Math.round(100*clamp((reading-low)/(high-low),0,1));
const asPercent=n=>n+'%';
const lantern=[
  '..###..',
  '.#####.',
  '#+++++#',
  '#+***+#',
  '#+***+#',
  '#+***+#',
  '#+++++#',
  '.#####.',
];
function lampColors(brightness){
  const light=brightness/100;
  const rim=[103,73,50],outside=[24,32,44];
  const glass=[38+light*180,45+light*111,53+light*19],flame=[43+light*212,46+light*168,54+light*67];
  const colors={'#':rim,'.':outside,'+':glass,'*':flame};
  return lantern.join('').split('').map(symbol=>colors[symbol]);
}
export const lampPicture=brightness=>colorGrid(lampColors(brightness),7,'灯りの強さ '+asPercent(brightness),12);
function rowOfLamps(brightness){
  const samples=brightness.map(lampColors);
  const pixels=lantern.flatMap((_,y)=>samples.flatMap(sample=>sample.slice(y*7,(y+1)*7)));
  return colorGrid(pixels,7*samples.length,'時間の順に並べた灯り。左から '+brightness.map(asPercent).join('、'),6);
}

const lightField=['light','光を受ける場所',{dark:'戸を閉じた部屋',sun:'日が差す部屋'}];
const sideField=['side','光を感じる部品の位置',{upper:'力を送る側',lower:'力が戻る側'}];
function divided(lightResistance,side='upper'){
  const bottom=side==='lower'?lightResistance:10;
  return 3.3*bottom/(10+lightResistance);
}
const traceSamples={steady:[30,30,18,12,8,5,5],moving:[30,10,26,8,21,5,5]};
function lampTrace({sample,interval,smooth}){
  const voltages=traceSamples[sample].flatMap((ohms,i)=>i%Number(interval)===0?[divided(ohms)]:[]);
  const counts=voltages.map(readLevel);
  const low=readLevel(divided(30)),high=readLevel(divided(5));
  const brightness=counts.map((count,i)=>{
    const then=smooth==='off'?count:(count+(counts[i-1]??count))/2;
    return level(then,low,high);
  });
  return {counts,brightness};
}
const roomLight=changingConditions([
  measurement('小さな絵の灯りに部屋の明るさを伝えたいリラに、光で働きが変わる部品を預かりました。二つの部品を並べ替え、その間で読む値が、部屋の明るさに合わせて増えるか減るか調べます。',
    [lightField,sideField],({light,side})=>{
      const resistance=light==='dark'?30:5,voltage=divided(resistance,side);
      return [['光を感じる部品の目盛り',resistance],['二つの部品の間で測った値',round(voltage)]];
    },[{light:'dark',side:'upper'},{light:'sun',side:'upper'},{light:'dark',side:'lower'},{light:'sun',side:'lower'}],
    ({light,side})=>lampPicture(level(readLevel(divided(light==='dark'?30:5,side)),0,1023))),
  measurement('光を感じる部品を力を送る側に置きました。戸を開ける途中で影が横切ると、絵の灯りはどう変わるでしょう。時々だけ測る場合と、今と一つ前の値を混ぜる場合も見比べます。',
    [['sample','戸の周り',{steady:'静かに戸を開ける',moving:'開ける間に影が横切る'}],
      ['interval','測る間隔',{'1':'一拍ごとに測る','2':'二拍ごとに測る'}],
      ['smooth','灯りに伝える値',{off:'今の値を使う',on:'直前と今の値を半分ずつ混ぜる'}]],settings=>{
      const {counts,brightness}=lampTrace(settings);
      const jump=brightness.slice(1).map((n,i)=>Math.abs(n-brightness[i]));
      return [['順に読み取った目盛り',counts.join('、')],['順に並べた灯りの強さ',brightness.map(asPercent).join('、')],
        ['続く二回で灯りが変わった最大の幅',Math.max(...jump)+'ポイント']];
    },[{sample:'steady',interval:1,smooth:'off'},{sample:'moving',interval:1,smooth:'off'},
      {sample:'moving',interval:2,smooth:'off'},{sample:'moving',interval:1,smooth:'on'}],
    settings=>rowOfLamps(lampTrace(settings).brightness)),
]);

const dialField=['stop','つまみの位置',{low:'左寄り',center:'真ん中',high:'右寄り'}];
const position={low:0.25,center:0.5,high:0.75,loose:0.125,shaky:0.5};
function dialTrace({stop,method,smooth}){
  const voltage=3.3*position[stop];
  const samples=(stop==='shaky'?[-0.012,0.006,-0.006,0.012]:[0]).map(noise=>readLevel(voltage+noise));
  const counts=samples.map((value,i)=>smooth==='on'?Math.round((value+(samples[i-1]??value))/2):value);
  const low=method==='adjusted'?readLevel(3.3*position.low):0,high=method==='adjusted'?readLevel(3.3*position.high):1023;
  return {samples,brightness:counts.map(n=>level(n,low,high)),outside:samples.some(n=>n<low||n>high)};
}
const dial=changingConditions([
  measurement('灯りを手で調整するつまみを試します。左寄り、真ん中、右寄りに回し、それぞれで道具が読む目盛りを確かめましょう。',
    [dialField],({stop})=>{
      const voltage=3.3*position[stop];
      return [['つまみの途中で測った値',round(voltage)],['道具が読み取った目盛り',readLevel(voltage)]];
    },[{stop:'low'},{stop:'center'},{stop:'high'}],({stop})=>lampPicture(Math.round(position[stop]*100))),
  measurement('つまみを器具に付けると、左寄りと右寄りで止まります。この二か所で灯りを消したり一番明るくしたりできるようにします。値が端から外れたときと、中央の値が揺れたときも試しましょう。',
    [['stop','つまみの状態',{low:'左の止め具',high:'右の止め具',loose:'左の止め具より外で値を受ける',shaky:'真ん中の値が揺れる'}],
      ['method','灯りを決める範囲',{whole:'つまみ全体の目盛り',adjusted:'二つの止め具に合わせる'}],
      ['smooth','灯りに伝える値',{off:'今の値を使う',on:'直前と今の値を半分ずつ混ぜる'}]],settings=>{
      const {samples,brightness,outside}=dialTrace(settings);
      return [['順に読み取った目盛り',samples.join('、')],['灯りの強さ',brightness.map(asPercent).join('、')],
        ['決めた範囲の外に出た値',outside?'あった':'なかった']];
    },[{stop:'low',method:'whole',smooth:'off'},{stop:'high',method:'whole',smooth:'off'},
      {stop:'low',method:'adjusted',smooth:'off'},{stop:'high',method:'adjusted',smooth:'off'},
      {stop:'loose',method:'adjusted',smooth:'off'},{stop:'shaky',method:'adjusted',smooth:'off'},
      {stop:'shaky',method:'adjusted',smooth:'on'}],settings=>rowOfLamps(dialTrace(settings).brightness)),
]);

export const workshopLampExperiments={
  'workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness':roomLight,
  'workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting':dial,
};
