import {digitWeightsAfter,digitWeightsBefore,digitTestCards} from './workshop-digit-model-data.js';

export const digitCardLabels=[3,5,8];
export function digitCard(label,index){
  return digitTestCards[digitCardLabels.indexOf(label)][index];
}

export function readDigitCard(pixels,state){
  const [windows,windowBias,outputWeights,outputBias]=state==='before'?digitWeightsBefore:digitWeightsAfter;
  const input=pixels.map(value=>value/16);
  const filtered=Array.from({length:6*6*8},(_,index)=>{
    const channel=index%8, x=Math.floor(index/8)%6, y=Math.floor(index/48);
    let sum=windowBias[channel];
    for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){
      sum+=input[(y+dy)*8+x+dx]*windows[(dy*3+dx)*8+channel];
    }
    return Math.max(sum,0);
  });
  const pooled=Array.from({length:3*3*8},(_,index)=>{
    const channel=index%8, x=Math.floor(index/8)%3, y=Math.floor(index/24);
    const start=(y*2*6+x*2)*8+channel;
    return Math.max(filtered[start],filtered[start+8],filtered[start+48],filtered[start+56]);
  });
  const scores=outputBias.map((bias,label)=>pooled.reduce((sum,value,i)=>sum+value*outputWeights[i*3+label],bias));
  const best=Math.max(...scores);
  const weights=scores.map(score=>Math.exp(score-best));
  const total=weights.reduce((sum,weight)=>sum+weight,0);
  return {input,filtered,pooled,probabilities:weights.map(weight=>weight/total),label:digitCardLabels[scores.indexOf(best)]};
}

export function assessDigitCards(state){
  return digitTestCards.map(group=>group.map(pixels=>readDigitCard(pixels,state).label));
}
