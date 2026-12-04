import { changingConditions, measurement } from './workshop-measurements.js';

const sentMarks=[0,0,1,1,0,1];
const senderBasis=[0,1,0,1,0,1];
const disturbedMarks=[0,0,0,0,0,1];
const choices={steady:[0,1,0,1,0,1],mixed:[0,1,1,1,0,0],noisy:[0,1,0,1,0,1]};
const light=measurement('東の見張りが光を六回送り、西の見張りも道具の向きを控えました。向きがそろった分だけ拾い、届いた印が何回違ったか数えよう。',
 [['way','西の道具の控え',{steady:'六回とも向きが合った',mixed:'向きが途中で二回違った',noisy:'向きはそろったが、灯りが二回乱れた'}]],
 ({way})=>{
  const same=choices[way].map((basis,i)=>basis===senderBasis[i]);
  const received=way==='noisy'?disturbedMarks:sentMarks;
  const kept=same.filter(Boolean).length;
  const different=same.filter((matched,i)=>matched&&received[i]!==sentMarks[i]).length;
  return [['比べられる印',kept+'個'],['合わなかった印',different+'個'],['便を続ける前に',
   different?'灯りの状態と相手を調べ直す':'相手の控えも見てから続ける']];
 },Object.keys(choices).map(way=>({way})));
const ways={
 light:['光を送り分ける道具を両港に置く','専用の道具を置き、相手の確認は別に行う'],
 tools:['今ある机で、よく調べられた計算の決まりを使う','机の用意と計算を調べ、共有する鍵の扱いを決める'],
};
const hardware=measurement('西へ鍵を渡すための台を選びます。光を送る仕掛けに必要なものと、いまある机で計算する時に必要なものを比べよう。',
 [['tool','西へつなぐ方法',Object.fromEntries(Object.entries(ways).map(([key,[label]])=>[key,label]))]],
 ({tool})=>[['用意すること',ways[tool][1]]],Object.keys(ways).map(tool=>({tool})));

const sheets={west:{name:'西の帳面',valid:true,days:3,spent:['栗','杉']},east:{name:'東の帳面',valid:true,days:2,spent:['楓']},
 broken:{name:'ページの前の印がつながらない帳面',valid:false,days:4,spent:[]}};
const ledger=measurement('一日の仕事を締める時、前日の印とつながりが合い、認められた印のある日が三日ある帳面を使います。持ってきた帳面の印と日数を見よう。',
 [['book','開く帳面',Object.fromEntries(Object.entries(sheets).map(([key,item])=>[key,item.name]))]],
 ({book})=>{
  const {valid,days}=sheets[book];
  return [['前の印とつながるか',valid?'つながる':'つながらない'],['認められた印がある日',days+'日'],
   ['この港の決まりで使うか',valid&&days>=3?'この帳面を使う':'別の帳面を確認する']];
 },[{book:'east'},{book:'broken'},{book:'west'}]);
const gifts={chestnut:['栗','持ち主',true],maple:['楓','持ち主',true],cedar:['松','持ち主のつもりの係',false]};
const transfers=measurement('西の帳面を開きました。送る係の印が合い、まだ帳面で使われていない札なら、新しい人に渡します。三通の手紙を照らそう。',
 [['give','譲り渡す手紙',{chestnut:'栗の札を譲る、印が合っている手紙',maple:'楓の札を譲る、印が合っている手紙',cedar:'松の札を譲る、印が合っていない手紙'}]],
 ({give})=>{
  const [name,sender,signed]=gifts[give],spent=sheets.west.spent.includes(name);
  return [['手紙を出した係',sender],['印と前の帳面',signed?'印は合った':'印は合わない'],
   ['もう使われたか',spent?'前の帳面にある':'まだ帳面にない'],
   ['この窓口の返事',signed&&!spent?'新しい人へ渡す':'この手紙では渡さない']];
 },[{give:'chestnut'},{give:'cedar'},{give:'maple'}]);

const lengths={small:1024,large:65536};
const previous={small:[0.340,0.496],large:[5.904,7.663]};
function measureHere(size){
 return {
  caption:'この端末で手紙を七回封じ、掛かった時間と、そろった手紙の長さを確かめます。',
  render(document){
   const result=document.createElement('div'),button=document.createElement('button'),note=document.createElement('p');
   button.type='button';
   button.textContent='この端末で封をして測る';
   note.setAttribute('role','status');
   button.onclick=async()=>{
    button.disabled=true;
    note.textContent='手紙を封じています。';
    try{
     const {crypto,performance}=document.defaultView,method='AES-GCM';
     const message=new Uint8Array(size),elapsed=[];
     const key=await crypto.subtle.generateKey({name:method,length:256},false,['encrypt']);
     let sealed;
     for(let i=0;i<7;i++){
      const iv=crypto.getRandomValues(new Uint8Array(12)),begin=performance.now();
      sealed=await crypto.subtle.encrypt({name:method,iv},key,message);
      elapsed.push(performance.now()-begin);
     }
     elapsed.sort((a,b)=>a-b);
     note.textContent='7回試した中央の時間は'+elapsed[3].toFixed(3)+'ミリ秒、封を付けた長さは'+sealed.byteLength+'目盛り、別に添える印は12目盛りです。';
    }catch{note.textContent='この端末では封の時間を測れませんでした。';}
    finally{button.disabled=false;}
   };
   result.append(button,note);
   return result;
  },
 };
}
const lengthsAndTime=measurement('同じ机で、小さな手紙と大きな手紙を二通りの封で比べました。控えを読み、封じる時間、封じた後の長さ、別に添える印を分けよう。',
 [['size','比べる手紙',{small:'長さ1,024の手紙',large:'長さ65,536の手紙'}]],
 ({size})=>[['工房の記録、100回分を七組測った中央の時間','一つ目の封 '+previous[size][0].toFixed(3)+'、二つ目の封 '+previous[size][1].toFixed(3)+'ミリ秒'],
  ['どちらの封も、付けた後の長さ',String(lengths[size]+16)],['別に添える印の長さ','12']],
 [{size:'small'},{size:'large'}],({size})=>measureHere(lengths[size]));
const scope=measurement('同じ封でも、船を待つ時間や手紙を開く時間は別に測ります。机で封をした数字だけで分かることと、まだ調べていない時間を見分けよう。',
 [['work','確かめる仕事',{seal:'机で手紙に封を付ける',deliver:'船で手紙を送り、受け取って開く'}]],
 ({work})=>[['この記録にあること',work==='seal'?'二通りの封を同じ机で比べた時間と長さ':'船の待ち時間と開封の時間は、この控えにない']],
 [{work:'seal'},{work:'deliver'}]);

export const secSealStandards={
 'workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation':changingConditions([light,hardware]),
 'workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history':changingConditions([ledger,transfers]),
 'workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench':changingConditions([lengthsAndTime,scope]),
};
