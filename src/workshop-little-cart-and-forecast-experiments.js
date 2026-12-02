import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const decimal=value=>String(Math.round(value*100)/100);
const brakeDistance=(speed,grip)=>speed*0.5+speed**2/(2*grip);
const parts=['parts','つないだ部品',{all:'距離を測る目と車輪を止める部品',blind:'車輪を止める部品だけ',noBrake:'距離を測る目だけ'}];
function connect(parts){
  const gap=parts==='blind'?null:2;
  const signal=gap!==null&&gap<=2;
  return {gap,signal,braked:signal&&parts!=='noBrake'};
}
const fit=measurement('石の置かれた道で、工房の小さな荷車を動かします。前に石があると知らせる部品と、車輪を止める部品をつないで、どこまで合図が届くか見よう。',
  [parts],
  ({parts})=>{
    const {gap,signal,braked}=connect(parts);
    return [['石までの距離',gap===null?'測れなかった':gap+' m'],['止まる合図',signal?'出た':'出なかった'],
      ['車輪',braked?'止める力が伝わった':'止める力が伝わらなかった']];
  },
  [{parts:'all'},{parts:'blind'},{parts:'noBrake'}],
  ({parts})=>picture('荷車で通った合図',ctx=>{
    const {gap,signal,braked}=connect(parts);
    for(const [i,[text,on]] of [['距離を測る',gap!==null],['合図を出す',signal],['車輪を止める',braked]].entries()){
      const x=25+i*108;
      ctx.fillStyle=on?'#9abfa9':'#d1b194';ctx.fillRect(x,59,99,40);
      ctx.fillStyle='#274337';ctx.fillText(text,x+5,83);
    }
  }));

const speeds=['speed','走る速さ',{1:'ゆっくり（1 m/s）',2:'速く（2 m/s）'}];
const stop=measurement('石まで2 mのところで止まる合図を出します。車輪を止め始めるまで半秒かかります。速さを替え、濡れた石畳でもどこまで進むか確かめよう。',
  [speeds,['surface','石畳',{dry:'乾いた道',wet:'濡れた道'}]],
  ({speed,surface})=>{
    const velocity=Number(speed),grip=surface==='wet'?0.5:1;
    const distance=brakeDistance(velocity,grip);
    return [['車輪を止め始めるまで',decimal(velocity*0.5)+' m'],['止まるまでに進む距離',decimal(distance)+' m'],
      ['石との間',distance<2?decimal(2-distance)+' m残った':distance===2?'石の位置で止まった':'石の位置までに止まれなかった']];
  },
  [{speed:1,surface:'dry'},{speed:2,surface:'dry'},{speed:1,surface:'wet'}]);

const secondLook=measurement('荷車が一度動いたあと、もう一度前を見ます。濡れた道では乾いた道より先へ滑りました。前の記録を使い続ける場合と、今見えた距離を使う場合を比べよう。霧の日も試せます。',
  [['road','動いたあとの道',{dry:'乾いている',wet:'滑りやすい',fog:'霧でよく見えない'}],
    ['look','判断に使う記録',{old:'前に測った距離',fresh:'今測り直した距離'}]],
  ({road,look})=>{
    const measured=look==='old'?3:road==='wet'?1.2:road==='fog'?null:2;
    const required=brakeDistance(1,road==='wet'?0.5:1);
    return [['判断に使った石までの距離',measured===null?'分からない':decimal(measured)+' m'],
      ['次の合図',measured===null?'動きを止め、係に知らせる':measured<=required?'これ以上進まず止める':'一歩進むよう合図する']];
  },
  [{road:'dry',look:'fresh'},{road:'wet',look:'old'},{road:'wet',look:'fresh'},{road:'fog',look:'fresh'}]);

const regions={
  port:{rain:[2,5,1,8,5,2,8,7],forecast:[2,6,1,7,5,1,9,8],local:[3,6,2,8,3,3,7,8],verified:2},
  hill:{rain:[7,5,2,1,3,9,6,2],forecast:[3,2,5,1,2,8,4,3],local:[8,6,2,1,5,8,6,2],verified:4},
};
function testSigns(region,route){
  const {rain,forecast,local,verified}=regions[region];
  const signals=forecast.map((value,i)=>route==='paired'&&Math.abs(local[i]-value)>=2?local[i]:value);
  return {matches:rain.map((value,i)=>(value>=5)===(signals[i]>=5)),time:1+(route==='paired'?verified:0)};
}
const locations=['region','知らせを届ける先',{port:'港',hill:'山'}];
const dispatch=measurement('工房の予報で雨が五目盛り以上なら、備えるように知らせます。見回りと照らす場合は、二目盛り以上違う日に見回りの値を使います。八日の見本で、現地の雨に合った日と確認の手間を数えよう。',
  [locations,['route','予報の出し方',{direct:'工房の知らせをすぐ出す',paired:'現地の知らせと照らす'}]],
  ({region,route})=>{
    const {matches,time}=testSigns(region,route);
    return [['八日のうち現地と合った日',matches.filter(Boolean).length+'日'],
      ['知らせを出すまでに使った時間',time+'刻み']];
  },
  [{region:'port',route:'direct'},{region:'hill',route:'direct'},{region:'hill',route:'paired'}],
  ({region,route})=>picture('現地の雨に合った日',ctx=>{
    for(const [i,match] of testSigns(region,route).matches.entries()){
      const x=25+i*39;
      ctx.fillStyle=match?'#a5c2af':'#d7ac83';ctx.fillRect(x,67,32,33);
      ctx.fillStyle='#274337';ctx.fillText(match?'○':'×',x+8,89);
    }
    ctx.fillText(locations[2][region]+'の八日分',25,46);
  }));

const reception={port:[8,2],hill:[4,4]};
const messages=measurement('港にも山にも、荷を守るために早く知らせたい人が十人います。鐘だけを鳴らす場合と、聞こえにくい場所にも札を運ぶ場合を比べよう。',
  [locations,['delivery','知らせ方',{bell:'鐘を鳴らす',paper:'鐘を鳴らし、札も運ぶ'}]],
  ({region,delivery})=>{
    const [heard,extra]=reception[region];
    const reached=heard+(delivery==='paper'?extra:0);
    return [['早く知らせが届いた人',reached+'人／10人'],['まだ知らせが届かない人',(10-reached)+'人'],
      ['札を運ぶ係が使った時間',delivery==='paper'?'二刻み':'なし']];
  },
  [{region:'port',delivery:'bell'},{region:'hill',delivery:'bell'},{region:'hill',delivery:'paper'}]);

const verify=measurement('出どころの分からない「雨は降らない」という札が届きました。見回りの係は強い雨を見ています。札をそのまま出す場合、係が調べても掲示を止められない場合、止めて確かめられる場合を試そう。',
  [['desk','掲示を受け持つ係',{auto:'届いた札をすぐ掲示する',watch:'係は照らせるが掲示は止められない',stop:'係が掲示を止めて確かめる'}]],
  ({desk})=>{
    const checked=desk!=='auto',held=checked&&desk==='stop';
    return [['出どころと現地を照らしたか',checked?'札の内容が現地と合わなかった':'照らしていない'],
      ['案内板で読める知らせ',held?'確認中。見回りでは強い雨':'雨は降らない']];
  },
  [{desk:'auto'},{desk:'watch'},{desk:'stop'}]);

export const workshopLittleCartAndForecastExperiments={
  'workshop-leave-enough-room-for-the-little-cart-to-stop':changingConditions([fit,stop,secondLook]),
  'workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port':changingConditions([dispatch,messages,verify]),
};
