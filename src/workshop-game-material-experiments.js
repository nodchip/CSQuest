import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {fragmentColor, fragmentPixels, readFragmentPixels} from './workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader.js';

const dark = [36,49,66], gold = [246,194,94], blue = [100,180,220], red = [207,110,93];
const strip = (colors,caption) => colorGrid(colors,colors.length,caption,18);
const bars = (values,ceiling,caption) => colorGrid(values.flatMap(value =>
  Array.from({length:16},(_,i) => i<Math.ceil(value*16/ceiling) ? value>ceiling ? red : gold : dark)),16,caption,10);
function saveMedia({size,sound,packageSize}) {
  const edge=Number(size);
  const image=edge*edge*4;
  const channels=Number(sound);
  const audio=22050*2*3*channels;
  return {image,audio,total:image+audio,packed: Number(packageSize)+Math.round(audio/8)};
}
const allowed=420000;
const media = changingConditions([
  measurement('灯集めの絵札と、橋を開ける合図を旅の板に載せます。手元で使える置き場は42万目盛りです。絵札を小さくしたり、同じ音を一つの筋で届けたりして、広さが足りるか試しましょう。荷を詰めて届けるときの大きさも比べてください。',
    [['size','絵札の幅と高さ',{'256':'大きな絵札','128':'小さな絵札'}],
     ['sound','音を記す筋',{'1':'一筋','2':'左右の二筋'}],
     ['packageSize','荷の詰め方',{'18000':'小さくまとめる','36000':'ゆるくまとめる'}]],settings => {
      const {image,audio,total,packed}=saveMedia(settings);
      return [['開いた絵札',image],['鳴らす音の記録',audio],['手元で使う合計',total],
        ['送る荷の大きさの目安',packed],['置き場',total<=allowed?'足りる':'足りない']];
    }, [{size:256,sound:2,packageSize:36000},{size:256,sound:2,packageSize:18000},
      {size:256,sound:1,packageSize:18000},{size:128,sound:2,packageSize:18000}],
    settings => {const result=saveMedia(settings);return bars([result.total,result.packed],allowed,'上が手元で使う置き場、下が送る荷。赤は置き場の上限を超えた印。');}),
  measurement('橋が開くのは三刻目で、鐘で知らせます。音を消している旅人にも分かるよう、文字札を出しましょう。文字が一刻早く出たときに、三刻目でも読めるか試してください。',
    [['notice','文字札',{none:'出さない',early:'橋が開く一刻前に出す',onTime:'橋が開くときに出す'}],
     ['mute','音',{on:'鐘を鳴らす',off:'音を消す'}]],({notice,mute}) => {
      const text=notice==='onTime';
      const heard=mute==='on';
      return [['三刻目の鐘',heard?'聞こえる':'聞こえない'],['三刻目の文字札',text?'「橋が開きました」':'出ていない'],
        ['橋が開いたこと',text||heard?'伝わる':'伝わらない']];
    }, [{notice:'none',mute:'off'},{notice:'early',mute:'off'},{notice:'onTime',mute:'off'}],({notice,mute}) =>
      colorGrid([dark,dark,mute==='on'?gold:dark,dark,dark,notice==='early'?blue:dark,notice==='onTime'?blue:dark,dark],4,
        '一刻目から四刻目。上の行は鐘、下の行は文字札。',18)),
]);

const palette = ['palette','塗り方',{smooth:'左から右へ少しずつ色を変える',bands:'境目で二色に分ける'}];
function shade(settings) {
  return {width:96,height:48,pixels:fragmentPixels(settings),caption:'同じ形の看板を、選んだ塗り方で描いた。',readPixels:
    document => readFragmentPixels(document,settings)};
}
const shaders = changingConditions([
  measurement('工房の看板は形をそのままにして、色だけ塗り替えます。少しずつ色を変える塗り方と、境目で二色に分ける塗り方を試し、左と右の緑の濃さを読んでみましょう。',
    [palette],({palette}) => {
      const settings={palette,edge:.5};
      return [['左の緑',fragmentColor(24,settings)[1]],['右の緑',fragmentColor(72,settings)[1]],['看板の横幅',96]];
    }, [{palette:'smooth'},{palette:'bands'}],({palette}) => shade({palette,edge:.5})),
  measurement('二色の境目を左寄り、真ん中、右寄りへ動かします。形を描き直さなくても、どの色の部分が広くなるかを比べましょう。',
    [['edge','境目',{'0.25':'左寄り','0.5':'真ん中','0.75':'右寄り'}]],({edge}) => {
      const darkWidth=Math.round(Number(edge)*96);
      return [['暗い部分の幅',darkWidth],['明るい部分の幅',96-darkWidth],['看板の横幅',96]];
    }, [{edge:.25},{edge:.5},{edge:.75}],({edge}) => shade({palette:'bands',edge:Number(edge)})),
]);

const work = [['舟を動かす',7],['灯をともす',1],['絵を塗る',8],['知らせを出す',4]];
const workColors=[blue,red,gold,[145,205,158]];
const moments=work.flatMap(([,duration],i)=>Array(duration).fill(i));
function profile({interval,start}) {
  const sampled=[];
  for(let i=Number(start);i<moments.length;i+=Number(interval)) sampled.push(moments[i]);
  return sampled;
}
const measureMemory = ({points,extras}) => {
  const vertices=Number(points)*2*4;
  return {vertices,total:vertices + 65536 + (extras==='preloaded' ? 32768 : 0)};
};
const profiler = changingConditions([
  measurement('工房の遊びが止まる理由を探します。札に刻みを入れ、何刻かおきにそのときの仕事をのぞきます。一刻しか続かない「灯をともす」を見つけられるように、のぞく間隔や最初の刻を変えてみましょう。',
    [['interval','のぞく間隔',{'4':'四刻ごと','1':'一刻ごと'}],['start','最初にのぞく刻',{'0':'はじめから','3':'三刻待ってから'}]],settings => {
      const sampled=profile(settings);
      return [['のぞいた回数',sampled.length],['灯をともす仕事を見た回数',sampled.filter(job=>job===1).length],
        ['見た仕事',work.filter((_,i)=>sampled.includes(i)).map(([name])=>name).join('、')]];
    }, [{interval:4,start:0},{interval:4,start:3},{interval:1,start:0}],
    settings => colorGrid(profile(settings).map(index=>workColors[index]),10,'左から順に、のぞいたときにしていた仕事。',18)),
  measurement('舟の絵を記す点を増やすと、点を置く棚が広く要ります。別の絵札を先に用意しておく場合も試し、点の棚と、工房で使う棚の合計を比べましょう。',
    [['points','舟を描く点',{'2048':'少ない点で描く','4096':'点を二倍にする'}],
     ['extras','別の絵札',{none:'まだ置かない',preloaded:'先に棚に置く'}]],settings => {
      const {vertices,total}=measureMemory(settings);
      return [['舟の点を置く広さ',vertices],['工房で使う広さの合計',total]];
    }, [{points:2048,extras:'none'},{points:4096,extras:'none'},{points:4096,extras:'preloaded'}],
    settings => {const {vertices,total}=measureMemory(settings);return bars([vertices,total],140000,
      '上が舟の点に使う広さ、下が工房で使う広さの合計。');}),
]);

export const workshopGameMaterialExperiments = {
  'workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs':media,
  'workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader':shaders,
  'workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures':profiler,
};
