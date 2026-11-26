import {eventCards} from './event-independence.js';

// Each entry counts equally likely draws of a card with the given marks.
export const independenceDraws = [
 {title:'印の組み合わせごとに枚数が違う袋', counts:{both:2, sunOnly:1, bellOnly:1, neither:1}},
 {title:'晴れの札がない日', counts:{both:0, sunOnly:0, bellOnly:3, neither:2}}
];

export function independenceTotals({both,sunOnly,bellOnly,neither}){
 const sun=both+sunOnly,bell=both+bellOnly,total=sun+bellOnly+neither;
 return {both,sun,bell,total,independent:both*total===sun*bell};
}

export function replayEventIndependence(kind,history){
 if(!['balanced','linked','disjoint'].includes(kind)||!Array.isArray(history)||history.length>40)return null;
 const cards=eventCards(kind),selected=[];
 const both=cards.flatMap((c,i)=>c.sun&&c.bell?[i]:[]);
 const sun=cards.filter(c=>c.sun).length,bell=cards.filter(c=>c.bell).length,total=cards.length;
 let phase=0,done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(phase===0){
   if(action==='check'){
    if(selected.length!==both.length||both.some(i=>!selected.includes(i)))return null;phase=1;
   }else{const m=/^toggle:([0-7])$/.exec(action);if(!m)return null;const n=Number(m[1]),i=selected.indexOf(n);if(i<0)selected.push(n);else selected.splice(i,1);}
  }else if(phase===1){
   const correct=both.length*total===sun*bell;
   if(action!==(correct?'relation:independent':'relation:dependent'))return null;
   phase=2;
   done=kind!=='disjoint';
  }else if(phase===2){
   if(action!=='answer:exclusive-dependent')return null;
   phase=3;
  }else{
   const {independent}=independenceTotals(independenceDraws[phase-3].counts);
   if(action!==(independent?'product:independent':'product:dependent'))return null;
   phase++;
   done=phase===3+independenceDraws.length;
  }
 }
 return {cards,selected,phase,done,overlap:both.length,sun,bell,total};
}
