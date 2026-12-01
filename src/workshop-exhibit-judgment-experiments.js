import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[36,47,59],gold=[224,183,101],blue=[115,168,215],red=[219,111,92],green=[116,178,131];
const stops=['stop','止める合図',{end:'最後まで待つ',hand:'見る人の手元から止める',staff:'係の合図で止める'}];
function pauseExhibit({stop,view,room}){
  const pause=stop!=='end';
  const outside=pause&&view==='open';
  const clear=room!=='blocked';
  return {pause,outside,ready:outside&&clear};
}
function roomPicture(settings){
  const {pause,outside}=pauseExhibit(settings);
  const room=Array.from({length:11*7},(_,i)=>{
    const x=i%11,y=Math.floor(i/11);
    if(!outside)return pause?dark:((x+y)%4===0?blue:dark);
    if(x===2&&y===3)return gold;
    if(x>=4&&x<=8&&y===3)return settings.room==='blocked'&&x===6?red:green;
    return dark;
  });
  return colorGrid(room,11,outside?'金色は来場者、緑は通り道、赤は通り道に入った物。':pause?'絵は止まりました。外の通り道はまだ見えません。':'絵は動き続けています。',15);
}
const viewField=['view','止めた後に見えるもの',{cover:'止まった絵が目の前に残る',open:'絵を脇へよけ、実際の部屋を見る'}];
const pause=changingConditions([
  measurement('顔を向けると、その先に絵がついてくる展示です。絵を見ている人が途中で休みたいと申し出ました。手元から止め、絵を脇によけると周りを見られるか確かめましょう。',
    [stops,viewField],settings=>{
      const {pause,outside}=pauseExhibit(settings);
      return [['絵の動き',pause?'止まった':'動き続けている'],['実際の部屋',outside?'見える':'見えない']];
    },[{stop:'end',view:'cover'},{stop:'hand',view:'cover'},{stop:'hand',view:'open'}],roomPicture),
  measurement('始める前には空いていた通り道に、途中で荷箱が置かれました。係も止められるようにし、通り道を確認するまでは、座ったまま静かな案内を見られるようにしましょう。',
    [['room','通り道',{clear:'空いている',blocked:'荷箱が置かれた'}],stops,viewField],settings=>{
      const {pause,outside,ready}=pauseExhibit(settings);
      return [['通り道',!outside?'見直せていない':ready?'空いている':'荷箱がある'],
        ['次に選べること',ready?'通り道を確かめて再開':pause?'静かな案内を読む、または終える':'止めるまで動く絵が続く']];
    },[{room:'clear',stop:'hand',view:'open'},{room:'blocked',stop:'end',view:'cover'},
      {room:'blocked',stop:'staff',view:'open'}],roomPicture),
]);

const methods=['method','入口で確かめる物',{token:'持ってきた会員札',one:'本人が申し出た会員札と顔',all:'通る人の顔を名簿から探す'}];
const visitors=[{member:true,score:.91},{member:true,score:.54},{member:false,score:.79},{member:false,score:.27}];
function examine({method,recheck,alternative}){
  const scanned=method==='all'?visitors:method==='one'?visitors.filter(visitor=>visitor.member):[];
  const outcomes=visitors.map(visitor=>{
    const matched=method==='token'?visitor.member:method==='one'?visitor.member&&visitor.score>=.7:visitor.score>=.7;
    return matched||(recheck==='on'&&visitor.member);
  });
  return {faces:scanned.length,averted:visitors.filter((visitor,i)=>visitor.member&&!outcomes[i]).length,
    mistaken:visitors.filter((visitor,i)=>!visitor.member&&outcomes[i]).length,
    wait:alternative==='slow'?20:3,outcomes};
}
const door=changingConditions([
  measurement('書庫の入口で、二人は会員札を持ち、二人は通りがかりました。三つの確かめ方で、顔を調べる人数と、通れるはずの人や通りがかりの人への扱いを見比べます。',
    [methods],settings=>{
      const {faces,averted,mistaken}=examine(settings);
      return [['顔を調べた人数',faces+'人'],['入れなかった会員',averted+'人'],['会員と取り違えた人',mistaken+'人']];
    },[{method:'token'},{method:'one'},{method:'all'}],settings=>{
      const {outcomes}=examine(settings);
      return colorGrid(outcomes.map(passed=>passed?green:red),4,'左の二人は会員。緑は入れた人、赤は入れなかった人。',29);
    }),
  measurement('希望する人だけ、申し出た会員札と顔を照らす案です。顔で確認できなかった人が係に尋ね直せるか、最初から会員札だけを使うとどのくらい待つかを試します。',
    [['recheck','顔で確認できなかったとき',{off:'その場で断る',on:'係が会員札を確かめ直す'}],
      ['alternative','顔を使わない列',{slow:'係は別の仕事の合間に来る',equal:'どちらの列にも係がいる'}]],settings=>{
      const {averted,wait}=examine({method:'one',...settings});
      return [['尋ね直しても入れなかった会員',averted+'人'],['顔を使わない列の待ち時間',wait+'分'],
        ['顔を使う列の待ち時間','3分']];
    },[{recheck:'off',alternative:'slow'},{recheck:'on',alternative:'slow'},{recheck:'on',alternative:'equal'}]),
]);

const winds=[[6,8],[7,null],[8,14]],forward=320,backward=-160;
function measuredWind(style){
  const low=winds[0][1],high=winds[2][1];
  return style==='guess'?{value:(low+high)/2,note:'前後から見積もった値'}:{value:'空白',note:'測っていない'};
}
function windPicture({style}){
  const points=winds.map(([hour,value])=>[hour,value??measuredWind(style).value]);
  const cells=Array.from({length:13*12},(_,i)=>{
    const x=i%13,y=15-Math.floor(i/13);
    const found=points.find(([hour,value])=>(hour-6)*5+1===x&&value===y);
    return found?found[0]===7?gold:blue:dark;
  });
  return colorGrid(cells,13,'青は測った6時と8時。金色の点がある場合は、前後から見積もった7時の値。',11);
}
function snapshots({rate,mark}){
  const period=mark==='same'?120:360;
  const turn=(speed,i)=>((speed*i/Number(rate)%period)+period)%period;
  const a=Array.from({length:4},(_,i)=>turn(forward,i)),b=Array.from({length:4},(_,i)=>turn(backward,i));
  return {a,b,same:a.every((value,i)=>value===b[i])};
}
function fanRow(settings){
  const {a,b}=snapshots(settings);
  const size=21;
  const samples=[...a,...b];
  const pixels=Array.from({length:size*size*8},(_,i)=>{
    const x=i%(size*4),y=Math.floor(i/(size*4));
    const dx=x%size-10,dy=y%size-10,radius=Math.hypot(dx,dy);
    if(radius<1.5)return gold;
    if(radius>8)return dark;
    const angle=Math.atan2(-dy,dx)*180/Math.PI;
    const offset=((angle-samples[4*Math.floor(y/size)+Math.floor(x/size)] + 720)%360);
    const blade=Math.round(offset/120)%3;
    return Math.abs(offset-120*Math.round(offset/120))<=11?
      settings.mark==='marked'&&blade===0?gold:blue:dark;
  });
  return colorGrid(pixels,size*4,'上は右へ回る仮定、下は左へ回る仮定。左から順に写した四枚。',3);
}
const observations=changingConditions([
  measurement('風を測る道具は、6時には8、8時には14を記録しました。7時の記録がありません。空白のままの図と、前後から値を見積もった図で、何が確かめられるか見比べます。',
    [['style','7時をどう描くか',{blank:'空白のままにする',guess:'前後から見積もった点を置く'}]],({style})=>{
      const {value,note}=measuredWind(style);
      return [['6時に測った値',8],['7時に図へ出す値',value],['7時の値の扱い',note],['8時に測った値',14]];
    },[{style:'blank'},{style:'guess'}],windPicture),
  measurement('三枚の羽根が回る様子を写します。一秒に四枚写すと、右へ回る仮定と左へ回る仮定の絵が同じになるか確かめましょう。もっと細かく写す場合と、一枚の羽根だけに印を付ける場合も試します。',
    [['rate','一秒に写す枚数',{4:'四枚',8:'八枚'}],['mark','羽根の印',{same:'三枚とも同じ',marked:'一枚だけに印を付ける'}]],settings=>{
      const {a,b,same}=snapshots(settings);
      return [['右へ回る仮定で写った向き',a.join('、')+'度'],['左へ回る仮定で写った向き',b.join('、')+'度'],
        ['二つの絵を見分けられるか',same?'見分けられない':'見分けられる']];
    },[{rate:4,mark:'same'},{rate:8,mark:'same'},{rate:4,mark:'marked'}],fanRow),
]);

export const workshopExhibitJudgmentExperiments={
  'workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings':pause,
  'workshop-decide-whether-face-recognition-is-justified-at-a-museum-door':door,
  'workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward':observations,
};
