export const moduloWheelCases={positive:[[8]],negative:[[-2]],compare:[[-2,4],[8,4]]};
export function wheelPosition(value,modulus=5){return ((value%modulus)+modulus)%modulus;}

export const modularPractice=[
 {title:'輪の上で引く',expression:'−3 − 6',modulus:7,value:-3-6,
  hint:'引き算は、輪を逆向きに進む動きです。'},
 {title:'同じ動きを繰り返す',expression:'(−3) × 4',modulus:7,value:-3*4,
  hint:'−3 を４回足した位置を求めます。−3 と同じ位置の４を代わりに使っても求められます。'},
 {title:'掛け算の途中で余りを使う',expression:'3⁴',modulus:7,value:3**4,
  hint:'3 × 3 を先に計算して余りを取り、得られた余りを二乗しても同じ位置になります。'},
 {title:'掛けると１になる数を探す',expression:'5 × x ≡ 1',modulus:7,factor:5,target:1,
  hint:'５を掛けて７で割ったとき、余りが１になる x を探します。この x は５の逆元で、５で割る代わりに掛けられます。'},
 {title:'逆元を掛けて割る',expression:'5 × x ≡ 2',modulus:7,factor:5,target:2,
  hint:'法７での「２÷５」を考えます。両辺に５の逆元である３を掛けると、左辺は x と同じ位置になります。'},
 {title:'逆元がない場合を調べる',expression:'4 × x ≡ 1',modulus:6,factor:4,target:1,
  hint:'４と６はともに偶数です。４を何倍かした数を６で割ったときの余りが奇数になるか考えましょう。'},
 {title:'答えが複数ある場合を調べる',expression:'4 × x ≡ 2',modulus:6,factor:4,target:2,
  hint:'０〜５の中から４を掛けたときに余りが２になる数をすべて探します。',
  options:['none','2','2,5','1,4']}
];

export function modularAnswers({modulus,value,factor,target}){
 if(value!==undefined)return [wheelPosition(value,modulus)];
 return Array.from({length:modulus},(_,x)=>x).filter(x=>wheelPosition(factor*x,modulus)===target);
}

export function replayModuloWheel(kind,history){
 if(!Object.hasOwn(moduloWheelCases,kind)||!Array.isArray(history))return null;
 const cases=moduloWheelCases[kind];let scene=0,index=0,position=0,total=0,results=[],practiceStep=null,done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(scene===cases.length){
   if(practiceStep===null){
    if(kind!=='compare'||action!=='answer:same')return null;
    practiceStep=0;
   }else{
    const expected=modularAnswers(modularPractice[practiceStep]).join(',')||'none';
    if(action!==`practice:${expected}`)return null;
    practiceStep++;
    done=practiceStep===modularPractice.length;
   }
   continue;
  }
  if(action==='reset'){index=0;position=0;total=0;continue;}
  const steps=cases[scene];
  if(index<steps.length){if(action!==`step:${steps[index]}`)return null;total+=steps[index];position=wheelPosition(total);index++;continue;}
  if(action!==`position:${position}`)return null;
  results.push({steps:[...steps],total,position});scene++;index=0;position=0;total=0;if(scene===cases.length&&kind!=='compare')done=true;
 }
 return {scene,index,position,total,results,practiceStep,done};
}
