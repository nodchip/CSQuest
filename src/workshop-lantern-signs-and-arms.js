import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';
import {keyframePosition} from './keyframe-motion.js';
import {baseAngles,elbowAngles,armPose} from './arm-kinematics.js';

const contrastOptions={soft:'下地に近い色',bold:'下地と違いの大きい色'};
const lightOptions={dark:'灯りを落とす',bright:'強い灯りを当てる'};
function inks(ink,room){
  return {background:room==='dark'?37:202,text:room==='dark'?(ink==='soft'?51:232):(ink==='soft'?183:39)};
}
const readSign=measurement('門の案内を、灯りを落とした部屋と明るい部屋に置きます。字と下地の色も替え、どれぐらい見え方が変わるか調べよう。',
  [['ink','案内の字の色',contrastOptions],['room','部屋の灯り',lightOptions]],({ink,room})=>{
    const {background,text}=inks(ink,room);
    return [['字と下地の濃さの差',Math.abs(text-background)],['この絵の字の色の明るさ',text]];
  },[{ink:'soft',room:'dark'},{ink:'soft',room:'bright'},{ink:'bold',room:'bright'},{ink:'bold',room:'dark'}],({ink,room})=>workshopCanvasPicture('門の案内。部屋の灯りを替えた静止画。',ctx=>{
    const {background,text}=inks(ink,room);
    ctx.fillStyle='rgb('+[background,background,background].join(',')+')';ctx.fillRect(0,0,320,176);
    ctx.fillStyle='rgb('+[text,text,text].join(',')+')';ctx.font='36px serif';ctx.fillText('東の門はこちら',24,98);
  }));
const shadows=measurement('角の灯りの近くでは、下地の明るさが変わります。同じ案内で下地の二つの明るさを比べ、字との差が保たれるか見よう。',
  [['ink','字の色',{soft:'下地に近い色',bold:'下地と違いの大きい色'}],['back','下地の明るさ',{shade:'影がかかったとき',light:'灯りが当たったとき'}]],({ink,back})=>{
    const bg=back==='shade'?100:116,fg=ink==='soft'?119:222;
    return [['字と下地の濃さの差',Math.abs(fg-bg)]];
  },[{ink:'soft',back:'shade'},{ink:'soft',back:'light'},{ink:'bold',back:'light'},{ink:'bold',back:'shade'}]);
const useBoards=measurement('よく通る広間と静かな控え室に案内を置きます。案内の同じ位置へ目を戻したときに字が残るか確かめよう。',
  [['notice','掲示する案内',{stay:'同じ位置にずっと案内を置く',moving:'案内を時間で別の位置に移す'}],
   ['look','目を向けた時刻',{first:'通りがかったとき',later:'あとで振り返ったとき'}]],({notice,look})=>{
    const spot=notice==='moving'&&look==='later'?'別の欄':'はじめの欄';
    return [['案内がある場所',spot],['はじめの欄を見た人',spot==='別の欄'?'前と違う場所を探す':'まだそこに案内がある']];
  },[{notice:'stay',look:'first'},{notice:'stay',look:'later'},{notice:'moving',look:'later'}]);

const bendModes={linear:'同じ間隔で動かす',smooth:'最初と最後をゆっくり動かす'};
const times={first:'始めから一つ目の印',middle:'半分のところ',near:'着く一つ前の印',end:'到着したとき'};
const timeValue={first:1,middle:2,near:3,end:4};
function framePos({mode,time}){return keyframePosition(mode,timeValue[time])/4;}
const track=measurement('灯りを棚の端まで運ぶ人形を仕立てます。ゆっくり動き始める場合と、同じ速さで運ぶ場合で、最初の足あとがどこにつくか見よう。',
  [['mode','運ぶ速さ',bendModes],['time','確かめる印',times]],({mode,time})=>[['人形が進んだ距離',framePos({mode,time})]],
  [{mode:'linear',time:'first'},{mode:'smooth',time:'first'},{mode:'smooth',time:'middle'},{mode:'linear',time:'middle'}],
  values=>workshopCanvasPicture('人形の位置。出発と到着のあいだの印を比べる。',ctx=>{
    ctx.strokeStyle='#2e514b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(38,128);ctx.lineTo(282,128);ctx.stroke();
    for(let i=0;i<=4;i++){ctx.fillStyle='#76552b';ctx.fillRect(38+61*i,120,2,16);}
    ctx.fillStyle='#aa6130';ctx.beginPath();ctx.arc(38+122*framePos(values),103,15,0,2*Math.PI);ctx.fill();
  }));
const compareStride=measurement('最初に動いた量と、着く直前に動いた量も帳面に残します。同じ印に着いても、最後のひと足が違うか調べよう。',
  [['mode','運ぶ速さ',bendModes],['when','調べる区間',{early:'最初の印まで',last:'最後の一つ前から到着まで'}]],({mode,when})=>{
    const [a,b]=when==='early'?[0,1]:[3,4];
    return [['この区間で進んだ距離',(keyframePosition(mode,b)-keyframePosition(mode,a))/4]];
  },[{mode:'linear',when:'early'},{mode:'smooth',when:'early'},{mode:'smooth',when:'last'},{mode:'linear',when:'last'}]);
const direction=measurement('次は、人形が持った灯りの向きです。同じ向きを示す二種類の印をつなぐと、途中の印が消える場合があります。向きをそろえてからつなぐとどうなるでしょう。',
  [['sign','二つの向きの印',{apart:'同じ向きを表す反対の印のまま',same:'二つの印の符号をそろえる'}],['arrow','中ほどを見る印',{half:'ちょうど半分',quarter:'四分の一'}]],({sign,arrow})=>{
    const t=arrow==='half'?.5:.25;
    const end=sign==='apart'?-1:1;
    const magnitude=Math.abs(1-t+t*end);
    return [['途中の印の長さ',magnitude],['途中の印から向きを戻せるか',magnitude===0?'長さが消えたので戻せない':'長さをそろえ直せる']];
  },[{sign:'apart',arrow:'half'},{sign:'apart',arrow:'quarter'},{sign:'same',arrow:'half'}]);

const baseLabels=Object.fromEntries(baseAngles.map((n,i)=>[n,['右へ','上へ','左へ','下へ'][i]]));
const elbowLabels=Object.fromEntries(elbowAngles.map((n,i)=>[n,['折り返す','右へ直角','そのまま','左へ直角'][i]]));
function coords([x,y]){return x+'、'+y;}
const mark=measurement('二本の棒を曲げて、右に一つ、上に一つの目印へランタンを運びます。二通りの曲げ方で、着く位置と灯りの向きを見よう。',
  [['base','根元の棒',baseLabels],['bend','二本目の曲げ方',elbowLabels]],({base,bend})=>{
    const {joint,tip}=armPose(Number(base),Number(bend));
    return [['ひじの位置',coords(joint)],['先端の位置',coords(tip)],['ランタンの向く方向',baseLabels[(Number(base)+Number(bend)+360)%360]]];
  },[{base:'0',bend:'0'},{base:'0',bend:'90'},{base:'90',bend:'-90'}],({base,bend})=>workshopCanvasPicture('関節とランタン、棚の目印',ctx=>{
    const {joint,tip}=armPose(Number(base),Number(bend)),xy=([x,y])=>[121+x*47,107-y*36];
    const [tx,ty]=xy([1,1]);ctx.fillStyle='#b9843f';ctx.fillRect(tx-7,ty-7,14,14);
    ctx.strokeStyle='#305852';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(...xy([0,0]));ctx.lineTo(...xy(joint));ctx.lineTo(...xy(tip));ctx.stroke();
    const [x,y]=xy(tip);ctx.fillStyle='#f2ae3b';ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.fill();
  }));
const reachable=measurement('棚の奥に目印を追加しました。腕の長さを変えずに届くか、棒を真っ直ぐ伸ばしたときの距離と比べよう。',
  [['shelf','目印の位置',{near:'右に一つ、上に一つ',edge:'真右に二つ',far:'真右に三つ'}]],({shelf})=>{
    const range=armPose(0,0).tip[0];
    const distance=shelf==='near'?Math.sqrt(2):shelf==='edge'?2:3;
    return [['目印とのまっすぐな距離',Number(distance.toFixed(2))],['腕で届くか',distance<=range?'届く範囲':'届かない']];
  },[{shelf:'near'},{shelf:'edge'},{shelf:'far'}]);
const matchDirection=measurement('同じ場所に届いた二つの腕で、ランタンの正面は同じ方向になるでしょうか。右向きに置きたい棚で試そう。',
  [['pose','目印に届く曲げ方',{lower:'根元を右、二本目を上へ',higher:'根元を上、二本目を右へ'}]],({pose})=>{
    const angles=pose==='lower'?[0,90]:[90,-90];
    return [['ランタンを置いた位置',coords(armPose(...angles).tip)],['右向きの指定に合うか',angles[0]+angles[1]===0?'合う':'上を向いてしまう']];
  },[{pose:'lower'},{pose:'higher'}]);

export const workshopLanternSignsAndArms={
  'workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark':changingConditions([readSign,shadows,useBoards]),
  'workshop-place-in-between-frames-along-a-smooth-motion-curve':changingConditions([track,compareStride,direction]),
  'workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles':changingConditions([mark,reachable,matchDirection]),
};
