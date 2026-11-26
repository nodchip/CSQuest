export const dispenserCards=[
 '台ごとに在庫を記録する',
 'すべての台に一つの在庫を共有させる',
 '在庫を公開し、呼び出し側が直接書き換えられるようにする',
 '在庫を非公開にし、残数を読む操作と取り出す操作を公開する',
 '初期在庫は０以上の整数だけ受け付ける',
 '初期在庫は負の数や小数も受け付ける',
 '在庫以内なら、負の数や０の取り出しも受け付ける',
 '取り出しは正の整数で、在庫以内のときだけ行う',
];

export function runDispenserTrial(cards){
 if([0,2,4,6].some(i=>cards.includes(i)===cards.includes(i+1))){
  return {ok:false,lines:['在庫の分け方、公開する操作、初期値、取り出し条件を一つずつ選びましょう。']};
 }
 const independent=cards.includes(0),hidden=cards.includes(3);
 const validInitial=cards.includes(4),validWithdrawal=cards.includes(7);
 const shared={units:0};

 class Dispenser{
  #inventory;
  constructor(initialUnits){
   if(validInitial&&(!Number.isInteger(initialUnits)||initialUnits<0)){
    throw new RangeError('初期在庫が不正です。');
   }
   const inventory=independent?{}:shared;
   inventory.units=initialUnits;
   if(hidden)this.#inventory=inventory;
   else this.inventory=inventory;
  }
  #record(){
   return this.#inventory??this.inventory;
  }
  remaining(){
   return this.#record().units;
  }
  take(units){
   if(units>this.remaining()||validWithdrawal&&(!Number.isInteger(units)||units<=0))return false;
   this.#record().units-=units;
   return true;
  }
 }

 const a=new Dispenser(5),b=new Dispenser(2);
 const initial=a.remaining()===5&&b.remaining()===2;
 const lines=[`作成直後の在庫はＡ ${a.remaining()}本、Ｂ ${b.remaining()}本。`];
 const moved=a.take(3);
 const separate=moved&&a.remaining()===2&&b.remaining()===2;
 lines.push(`Ａから３本は${moved?'成功':'拒否'}。在庫はＡ ${a.remaining()}本、Ｂ ${b.remaining()}本。`);

 const tooMuch=b.take(3);
 const enoughOnly=!tooMuch&&b.remaining()===2;
 lines.push(`Ｂから３本は${tooMuch?'成功':'拒否'}。Ｂの残りは${b.remaining()}本。`);
 const exact=b.take(2);
 const empty=exact&&b.remaining()===0;
 lines.push(`Ｂから２本は${exact?'成功':'拒否'}。Ｂの残りは${b.remaining()}本。`);

 const invalidAmounts=[0,-1,0.5].map(units=>b.take(units));
 const amountsSafe=invalidAmounts.every(result=>!result)&&b.remaining()===0;
 lines.push(`０本・負の数・小数の取り出しは${amountsSafe?'すべて拒否':'拒否できない値がある'}。Ｂの残りは${b.remaining()}本。`);

 const before=a.remaining();
 if(a.inventory)a.inventory.units=-7;
 const protectedStock=a.remaining()===before;
 lines.push(`Ａの在庫を外から直接変更する試行は${protectedStock?'在庫に影響なし':'在庫が変化'}。Ａの残りは${a.remaining()}本。`);

 const startsEmpty=new Dispenser(0).remaining()===0;
 lines.push(`在庫０本で作る試行は${startsEmpty?'成功':'拒否'}。`);

 const rejected=[-1,0.5].map(initialUnits=>{
  try{
   new Dispenser(initialUnits);
   return false;
  }catch(error){
   if(!(error instanceof RangeError))throw error;
   return true;
  }
 });
 const rejectedInvalid=rejected.every(Boolean);
 lines.push(`負の数・小数を初期在庫にした作成は${rejectedInvalid?'両方拒否':'拒否できない値がある'}。`);
 return {ok:initial&&separate&&enoughOnly&&empty&&amountsSafe&&protectedStock&&startsEmpty&&rejectedInvalid,lines};
}
