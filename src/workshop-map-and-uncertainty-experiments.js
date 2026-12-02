import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

function update(weights,chances,seen=true){
  const next=weights.map((weight,i)=>weight*(seen?chances[i]:1-chances[i]));
  const total=next.reduce((sum,value)=>sum+value,0);
  return next.map(value=>value/total);
}
const percent=value=>String(Number((value*100).toFixed(2)))+'%';
const initial=[{scout:'左',mark:'右'},{scout:'右',mark:'左'}];
const first=[0.75,0.25],second=[0.25,0.75];
const label=({scout,mark})=>'人形は'+scout+'、印は'+mark;
const crossing=({scout,mark})=>({scout:scout==='左'?'右':'左',mark});

const prior=measurement('人形が青い印を一度見ました。古い通路には二通りの位置と印の組がありえます。人形の位置か印の場所を先に確かめた場合と、まだどちらも分からない場合で、残す組を比べよう。',
  [['known','先に確かめたこと',{position:'人形は左側',mark:'印は左側',none:'どちらも未確認'}]],
  ({known})=>{
    const choices=initial.filter(pair=>known==='none'||(known==='position'?pair.scout:pair.mark)==='左');
    return [['帳面に残した組',choices.map(label).join(' ／ ')],['残った候補',choices.length+'通り']];
  },
  [{known:'position'},{known:'mark'},{known:'none'}],
  ({known})=>picture('通路の左右に残った人形と印の候補',ctx=>{
    for(const [i,pair] of initial.entries()){
      const x=25+i*156;
      const keep=known==='none'||(known==='position'?pair.scout:pair.mark)==='左';
      ctx.fillStyle=keep?'#a2c1ac':'#ddd1bc';ctx.fillRect(x,52,144,73);
      ctx.fillStyle='#274337';ctx.fillText('人形：'+pair.scout+'　印：'+pair.mark,x+8,81);
      ctx.fillText(keep?'候補に残した':'候補から外した',x+8,108);
    }
  }));

const firstPass=measurement('二つの組を同じくらいありそうだとして、青を見た直後の重みを求めます。そのあと人形だけを反対側へ動かし、どちらの印が残るか見てね。',
  [['move','人形を動かすか',{stay:'初めに青を見た側のまま',cross:'通路を渡る'}]],
  ({move})=>{
    const weights=update([0.5,0.5],first);
    const pairs=move==='cross'?initial.map(crossing):initial;
    return pairs.map((pair,i)=>[label(pair),percent(weights[i])]);
  },
  [{move:'stay'},{move:'cross'}]);
const secondPass=measurement('通路を渡ったあとに青を見たときと、見えなかったときで、残っている組の重みを比べよう。人形が渡っても、地面の印は動きません。',
  [['seen','渡ったあとの見回り',{blue:'青が見えた',none:'青は見えなかった'}]],
  ({seen})=>{
    const weights=update(update([0.5,0.5],first),second,seen==='blue');
    return initial.map(crossing).map((pair,i)=>[label(pair),percent(weights[i])]);
  },
  [{seen:'blue'},{seen:'none'}]);

const measures={dry:[9,10,11],damp:[12,13,14]};
const distance=measurement('十目盛りの所に柱があります。同じ道具で三度ずつ測り、乾いた床と湿った床の控えを比べよう。一回ずつの揺れと、どの回も大きめに出る違いを見てね。',
  [['surface','測ったときの床',{dry:'乾いた床',damp:'湿った床'}]],
  ({surface})=>{
    const record=measures[surface],average=record.reduce((sum,value)=>sum+value,0)/record.length;
    return [['三回の控え',record.join('・')],['三回の平均',average+'目盛り'],['柱までの本当の距離との差',(average-10)+'目盛り']];
  },
  [{surface:'dry'},{surface:'damp'}],
  ({surface})=>picture('三度測った柱までの距離',ctx=>{
    ctx.strokeStyle='#756552';ctx.beginPath();ctx.moveTo(220,27);ctx.lineTo(220,126);ctx.stroke();
    for(const [i,value] of measures[surface].entries()){
      const y=34+i*31;
      ctx.fillStyle='#a1c0ae';ctx.fillRect(34,y,value*18.6,19);
      ctx.fillStyle='#274337';ctx.fillText(String(value),39,y+14);
    }
    ctx.fillText('線は本当の距離（10目盛り）',32,147);
  }));

const wheel=measurement('湿った床で進むよう合図しました。車輪が回っても、人形が動けるのは四回のうち三回です。車輪の控えだけを見る場合と、固定した柱の位置を確かめる場合を試そう。',
  [['check','移動を確かめる方法',{wheel:'車輪が回った控え',copy:'同じ車輪の控えを二枚に写す',pillar:'柱がどこに見えるか確かめる'}]],
  ({check})=>{
    const position=check==='pillar'?[0,1]:[0.75,0.25];
    return [['一歩進んだ見込み',percent(position[0])],['同じ場所にいる見込み',percent(position[1])],
      ['新しく分かったこと',check==='pillar'?'柱との距離が変わっていなかった':'車輪が回ったことだけ']];
  },
  [{check:'wheel'},{check:'copy'},{check:'pillar'}]);

const shelf=measurement('棚のある場所と棚のない場所で、音を返す道具の反応を調べます。棚があれば五回に四回、なくても五回に一回は音が返ります。最初に音が返ったあと、二度目の結果で棚の見込みを見直そう。',
  [['next','二度目の控え',{none:'まだ測らない',hit:'音が返った',miss:'音が返らなかった'}]],
  ({next})=>{
    const chances=[0.8,0.2];
    const initial=update([0.5,0.5],chances);
    const weights=next==='none'?initial:update(initial,chances,next==='hit');
    return [['棚がある見込み',percent(weights[0])],['棚がない見込み',percent(weights[1])]];
  },
  [{next:'none'},{next:'miss'},{next:'hit'}]);

export const workshopMapAndUncertaintyExperiments={
  'workshop-update-a-map-and-position-together-when-landmarks-are-uncertain':changingConditions([prior,firstPass,secondPass]),
  'workshop-tell-measurement-noise-from-a-slip-before-moving':changingConditions([distance,wheel,shelf]),
};
