export const linearPolicyCards=[
 '同じ番号なら、その位置を返す',
 '違う番号なら、次の位置へ進む',
 '棚の端まで一致しなければ、不在と伝える',
 '目的より大きい番号に出会ったら、不在と伝える',
];
export const binaryPolicyCards=[
 '中央が目的より小さければ、その中央と左側を捨てる',
 '中央が目的以上なら、その位置を境目の候補に残して左側を調べる',
 '調べる範囲が空になったら、境目の番号が目的と同じか確かめる',
 '中央が目的と同じなら、すぐにその位置を返す',
 '境目に着いたら、番号を確かめずに見つかったと伝える',
];
export const searchCostCards=[
 '調べる棚の大きさは、本の冊数で表す',
 '本の番号と目的の番号を比べる操作を数える',
 '不在の本を探すとき、線形探索はすべての本を比べる',
 '二分探索では、１回比べるたびに残る本は多くても半分になる',
 '棚を整列する手間も、番号を比べる回数に含めたことにする',
];

export function traceLinearShelf(numbers,target,stopAtGreater=false){
 const probes=[];
 for(const [index,number] of numbers.entries()){
  probes.push(index);
  if(number===target)return {index,probes};
  if(stopAtGreater&&number>target)break;
 }
 return {index:-1,probes};
}

// [left, right) remains unclassified: everything left of it is smaller,
// and everything at or beyond right is at least target in a sorted shelf.
export function traceShelfBoundary(numbers,target,stopAtEqual=false){
 let left=0,right=numbers.length;
 const steps=[];
 while(left<right){
  const middle=Math.floor((left+right)/2),number=numbers[middle];
  const before=right-left;
  if(stopAtEqual&&number===target){
   steps.push({middle,number,before,after:0});
   return {boundary:middle,steps};
  }
  if(number<target)left=middle+1;
  else right=middle;
  steps.push({middle,number,before,after:right-left});
 }
 return {boundary:left,steps};
}

const linearCases=[[[60,10,40,20,20],20],[[25,5,10],15],[[],20]];
const binaryCases=[[[1,2,2,2,4,6],2],[[1,2,2,2,4,6],3],[[1,2,2,2,4,6],7],[[],2]];
const shelfLabel=numbers=>numbers.join('、')||'空';
const contains=(selection,required)=>required.every(card=>selection.includes(card));

export function runLinearShelfPolicy(selection){
 if(!contains(selection,[0,1,2]))return {ok:false,lines:['一致したとき、番号が違うとき、最後まで一致しないときの３つの動きを用意してください。']};
 const stopsEarly=selection.includes(3);
 const lines=linearCases.map(([numbers,target])=>{
  const {index,probes}=traceLinearShelf(numbers,target,stopsEarly);
  const seen=probes.map(i=>numbers[i]).join(' → ')||'比較なし';
  const result=index===-1?'不在':`左から${index+1}冊目`;
  const warning=index===-1&&numbers.includes(target)?'。棚にはあるのに、途中で探索を打ち切りました':'';
  return `棚 ${shelfLabel(numbers)}。目的 ${target}。比較した順 ${seen}。結果 ${result}${warning}。`;
 });
 return {ok:!stopsEarly,lines};
}

export function runBinaryShelfPolicy(selection){
 if(!contains(selection,[0,1,2]))return {ok:false,lines:['中央が小さいときと目的以上のときの範囲、範囲が空のときの確かめ方を用意してください。']};
 const stopsOnEqual=selection.includes(3),skipsCheck=selection.includes(4);
 const lines=binaryCases.map(([numbers,target])=>{
  const {boundary,steps}=traceShelfBoundary(numbers,target,stopsOnEqual);
  const found=skipsCheck||numbers[boundary]===target;
  const transition=steps.map(({number,before,after})=>`${number}を比較（残り ${before} → ${after} 冊）`).join('、')||'比較なし';
  const result=found?`左から${boundary+1}冊目にあると報告`:'不在';
  let warning='';
  if(found&&numbers[boundary]!==target)warning='。その場所には目的の本がありません';
  else if(found&&boundary!==numbers.indexOf(target))warning='。同じ番号が手前にもあります';
  return `棚 ${shelfLabel(numbers)}。目的 ${target}。${transition}。結果 ${result}${warning}。`;
 });
 return {ok:!stopsOnEqual&&!skipsCheck,lines};
}

export function runShelfComparisonPolicy(selection){
 const measurements=[7,8,16,64].map(size=>{
  const numbers=Array.from({length:size},(_,index)=>index+1),target=0;
  const linear=traceLinearShelf(numbers,target).probes.length;
  const binary=traceShelfBoundary(numbers,target).steps.length;
  return `${size}冊。端から一冊ずつ ${linear}回、真ん中で範囲を絞ると ${binary}回。`;
 });
 const explanation='次に調べる冊数は、中央を比べるたび多くても半分です。１冊残っていれば最後に１回比べます。この試行では、範囲を決める番号の比較を数え、整列や最後の一致確認は別にしています。';
 return {ok:selection.length===4&&contains(selection,[0,1,2,3]),lines:[...measurements,explanation]};
}
