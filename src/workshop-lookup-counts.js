import {changingConditions,measurement} from './workshop-measurements.js';

const tags=Array.from({length:128},(_,i)=>i*2);
const requests=Array.from({length:32},(_,i)=>(3+i*37)%256);
const indexed=new Set(tags);

function lookup(mode, batch){
 let checks=0, found=0;
 for(const name of batch){
  if(mode==='scan'){
   for(const tag of tags){
    checks++;
    if(name===tag){found++;break;}
   }
  }else{
   checks++;
   found+=Number(indexed.has(name));
  }
 }
 return {found, checks};
}
const countLookups=measurement('棚には128枚の札があります。伝票に書かれた札を、棚の端から探す台と、場所を控えた案内から探す台があります。同じ伝票を渡した時、両方が見つけた枚数を比べよう。',
 [['method','探す道具',{scan:'棚の端から札を一枚ずつ照らす',index:'札の番号から場所を引く控え'}],
  ['batch','探したい札の伝票',{small:'16枚の伝票',large:'32枚の伝票'}]],({method,batch})=>{
   const selected=requests.slice(0,batch==='small'?16:32);
   const {found,checks}=lookup(method,selected);
   return [['渡した伝票',selected.length+'枚'],['同じ番号の札が見つかった枚数',found+'枚'],
    ['棚または控えを見た回数',checks+'回']];
 },[{method:'scan',batch:'small'},{method:'index',batch:'small'},{method:'index',batch:'large'},{method:'scan',batch:'large'}]);

const measureWork=measurement('控えを使う前に、棚の札を全部見て控えを作ります。一回だけ探す日と、同じ大きさの仕事を八回頼む日で、準備も含めて控えを使う価値があるか確かめよう。',
 [['runs','16枚の伝票を頼む回数',{one:'1回',eight:'8回'}],
  ['setup','数に入れる仕事',{only:'探す時だけ',with:'札の場所を控える準備も含める'}]],({runs,setup})=>{
   const batch=requests.slice(0,16), repeats=runs==='one'?1:8;
   const plain=lookup('scan',batch), quick=lookup('index',batch);
   return [['棚を端から見る回数',plain.checks*repeats],['場所の控えを引く回数',quick.checks*repeats],
    ['場所の控えを作るために読む札',setup==='with'?tags.length:0],
    ['数えた仕事で控えを使う台が読んだ回数',quick.checks*repeats+(setup==='with'?tags.length:0)]];
 },[{runs:'one',setup:'only'},{runs:'one',setup:'with'},{runs:'eight',setup:'with'}]);

export const workshopLookupCounts={
 'workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work':changingConditions([countLookups,measureWork]),
};
