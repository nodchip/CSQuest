import {flipHamming,hammingCases,hammingSyndrome,original,parityGroups,receivedHamming} from './hamming.js';

export function parityCorrectionTrial(kind){
 const bits=receivedHamming(kind),syndrome=hammingSyndrome(bits);
 return {bits,syndrome,corrected:flipHamming(bits,syndrome),changed:hammingCases[kind].errors,original,groups:parityGroups};
}
const singleSyndrome=parityCorrectionTrial('single').syndrome;

export function replayParityLantern(kind,history){
 if(!['make','single','double'].includes(kind)||!Array.isArray(history)||history.length>32)return null;
 let bits=kind==='make'?[1,1,1,0]:[1,0,1,0],flips=[],checked=false,done=false,correction=null,oddGroups=[];
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){bits=kind==='make'?[1,1,1,0]:[1,0,1,0];flips=[];checked=false;correction=null;oddGroups=[];continue;}
  if(correction){
   if(correction==='checks'){
    const chosen=/^hamming:group:([124])$/.exec(action);
    if(chosen){
     const group=Number(chosen[1]);
     oddGroups=oddGroups.includes(group)?oddGroups.filter(n=>n!==group):[...oddGroups,group];
     continue;
    }
    if(action==='hamming:check'&&oddGroups.reduce((sum,n)=>sum+n,0)===singleSyndrome){correction='single';continue;}
   }else if(correction==='single'&&action===`hamming:correct:${singleSyndrome}`){correction='double';continue;}
   else if(correction==='double'&&action==='hamming:try'){correction='confirm';continue;}
   else if(correction==='confirm'&&action==='hamming:retry'){done=true;continue;}
   return null;
  }
  const m=/^flip:([1-4])$/.exec(action);
  if(m&&!checked){const i=Number(m[1])-1;if(kind==='make'&&i!==3)return null;bits[i]^=1;flips=flips.includes(i)?flips.filter(x=>x!==i):[...flips,i];continue;}
  if(action==='check'&&!checked){if(kind==='make'){if(bits.reduce((a,b)=>a+b,0)%2!==0)return null;done=true;}else {if(flips.length!==(kind==='single'?1:2))return null;checked=true;}continue;}
  if(checked&&action===(kind==='single'?'answer:detected':'answer:undetected')){
   if(kind==='double')correction='checks';else done=true;
   continue;
  }
  return null;
 }
 return {bits,flips,checked,done,correction,oddGroups,odd:bits.reduce((a,b)=>a+b,0)%2===1};
}
