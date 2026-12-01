import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {lampPicture} from './workshop-lamp-experiments.js';

const round=n=>Number(n.toFixed(3));
function pressButton({wire,button,rule}){
  if(wire==='open')return {signal:null,lit:false};
  const signal=button==='press'?0:3.3;
  return {signal,lit:rule==='low'?signal===0:signal>0};
}
function driveLamp({load,path}){
  const needed=load==='small'?(3.3-2)/330*1000:24;
  const supply=path==='direct'?8:40;
  return {needed,supply,lit:needed<=supply};
}
const switchLamp=changingConditions([
  measurement('リラは、ボタンを押しているあいだだけ机を照らしたいそうです。線をつなぎ、押した時と離した時の合図を調べましょう。灯りをつける合図を逆にした場合も試します。',
    [['wire','ボタンの線',{open:'外したまま',together:'道具につなぐ'}],['button','ボタン',{release:'離す',press:'押す'}],
      ['rule','灯りをつける合図',{low:'低い値が来たとき',high:'高い値が来たとき'}]],settings=>{
      const {signal,lit}=pressButton(settings);
      return [['届いた合図',signal===null?'線が外れている':signal===0?'低い値':'高い値'],['灯り',lit?'点いた':'消えたまま']];
    },[{wire:'open',button:'press'},{wire:'together',button:'release',rule:'low'},
      {wire:'together',button:'press',rule:'low'},{wire:'together',button:'release',rule:'high'},
      {wire:'together',button:'press',rule:'high'}],settings=>lampPicture(pressButton(settings).lit?100:0)),
  measurement('押すと灯る仕掛けに、もう一つ大きな灯りを試します。合図だけでつなぐ方法と、別の力を借りる仕掛けを足す方法で、灯りに必要な量が足りるか比べてください。',
    [['load','照らすもの',{small:'机の小さな灯り',large:'工房を照らす大きな灯り'}],
      ['path','力の取り方',{direct:'ボタンの道具から直接',separate:'合図を受け、別の道具から力を送る'}]],settings=>{
      const {needed,supply,lit}=driveLamp(settings);
      return [['灯りに必要な力の目盛り',round(needed)],['送れる力の上限',supply],['灯り',lit?'点いた':'力が足りないため停止']];
    },[{load:'small',path:'direct'},{load:'large',path:'direct'},{load:'large',path:'separate'}],
    settings=>lampPicture(driveLamp(settings).lit?100:0)),
]);

const light=['reading','光の目盛り',{dim:'暗い場所の20',half:'中ほどの50',sun:'明るい場所の80',missing:'合図が途切れた'}];
const targets={dim:20,half:50,sun:80};
function flagTarget(reading){
  return reading==='missing'?null:(targets[reading]-20)*120/60;
}
function flagTrial({reading,ticks,axis}){
  const target=flagTarget(reading),start=30;
  const travel=axis==='stuck'?0:Number(ticks)*15;
  const delta=target===null?0:target-start;
  return {target,angle:start+Math.sign(delta)*Math.min(travel,Math.abs(delta))};
}
function flagPicture(angle,target){
  const side=17,radius=7,center=8;
  const cells=Array(side**2).fill([35,47,61]);
  function index(degrees,length){
    const rad=degrees*Math.PI/180;
    return Math.round(center+length*Math.cos(rad))+side*Math.round(center-length*Math.sin(rad));
  }
  for(let r=0;r<=radius;r++)cells[index(angle,r)]=[238,193,93];
  if(target!==null)cells[index(target,radius)]=[121,190,241];
  const caption='金色の旗は'+angle+'度'+(target===null?'。合図を待っています。':'。青い目印は目標の'+target+'度。');
  return colorGrid(cells,side,caption,9);
}
const flag=changingConditions([
  measurement('工房の戸口に、明るさに合わせて向きが変わる旗を付けます。光の目盛りの20を左端、80を右端に合わせます。真ん中を読んだ場合と、合図が来なかった場合も試しましょう。',
    [light],({reading})=>[['受け取った光の強さ',targets[reading]??'合図が途切れた'],
      ['旗に伝える向き',flagTarget(reading)===null?'向きを変えず待つ':flagTarget(reading)+'度']],
    [{reading:'dim'},{reading:'half'},{reading:'sun'},{reading:'missing'}],
    ({reading})=>flagPicture(30,flagTarget(reading))),
  measurement('旗は最初30度を向いています。合図を送った直後と、一拍進めた後、七拍進めた後を比べましょう。軸がつかえた場合にも、旗が着いたか確かめてください。',
    [light,['ticks','合図の後に待つ時間',{0:'送った直後',1:'一拍',7:'七拍'}],
      ['axis','旗の軸',{free:'動く',stuck:'引っかかっている'}]],settings=>{
      const {target,angle}=flagTrial(settings);
      return [['伝えた向き',target===null?'指定なし':target+'度'],['実際の旗の向き',angle+'度'],
        ['目標への到着',target===null?'確認する目標がない':target===angle?'着いた':'まだ着いていない']];
    },[{reading:'sun',ticks:0,axis:'free'},{reading:'sun',ticks:1,axis:'free'},
      {reading:'sun',ticks:7,axis:'free'},{reading:'sun',ticks:7,axis:'stuck'},
      {reading:'dim',ticks:1,axis:'free'}],settings=>{
      const {angle,target}=flagTrial(settings);
      return flagPicture(angle,target);
    }),
]);

export const workshopConnectedToolsExperiments={
  'workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led':switchLamp,
  'workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target':flag,
};
