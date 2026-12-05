export const harborFormatCards=[
 '3桁ごとに点、小数点はコンマ（1.234,50）',
 '3桁ごとにコンマ、小数点は点（1,234.50）',
 '小数部を必ず2桁で表示する',
 '整数に丸めて表示する',
 '量った重さを渡す',
 '重さを渡さない',
];

export const harborFormatGroups=[
 {label:'区切り方',indices:[0,1]},
 {label:'小数部の桁数',indices:[2,3]},
 {label:'表示の道具に渡す値',indices:[4,5]},
];

const amounts=[1234.5,0,16.75];
const expectedAmounts=['1.234,50','0,00','16,75'];

export const harborFormatReference={
 caption:'北の船向けの重さの見本',
 columns:['量った重さ','掲示板の表示'],
 rows:amounts.map((amount,index)=>[amount+' kg',expectedAmounts[index]+' kg']),
};

export function runHarborFormatTrial(cards){
 if([0,2,4].some(i=>cards.includes(i)===cards.includes(i+1))){
  return {ok:false,lines:['区切り方、小数部の桁数、表示の道具に渡す値を、それぞれ1つ選んでください。']};
 }
 if(!cards.includes(4))return {ok:false,lines:['量った重さを渡していないため、掲示板に重さを表示できませんでした。']};
 const digits=cards.includes(2)?2:0;
 const format=new Intl.NumberFormat(cards.includes(0)?'de-DE':'en-US',{
  minimumFractionDigits:digits,maximumFractionDigits:digits,
 });
 const results=amounts.map(amount=>format.format(amount));
 return {
  ok:results.every((result,index)=>result===expectedAmounts[index]),
  lines:results.map((result,index)=>result===expectedAmounts[index]
   ? `${amounts[index]} kgは、船の人が読める「${result} kg」と表示されました。`
   : `${amounts[index]} kgは「${expectedAmounts[index]} kg」と表示する決まりです。今は「${result} kg」と出ています。`),
 };
}

export const harborBoardCards=[
 '到着欄に書く',
 '出発欄に書く',
 '出発欄に書く',
 '到着欄に書く',
];

export const harborBoardGroups=[
 {label:'到着の通知を受けたとき',indices:[0,1]},
 {label:'出発の通知を受けたとき',indices:[2,3]},
];

const events=['arrival','departure'];
const eventNames={arrival:'到着',departure:'出発'};

export const harborBoardReference={
 caption:'受付に届く通知の順番',
 columns:['試す順番','最初の通知','次の通知'],
 rows:[['朝','到着','出発'],['夜','出発','到着']],
};

export function runHarborBoardTrial(cards){
 if([0,2].some(i=>cards.includes(i)&&cards.includes(i+1))){
  return {ok:false,lines:['通知ごとに、書き込む欄を1つ選んでください。']};
 }
 const callbacks={arrival:cards.includes(0)?'arrival':cards.includes(1)?'departure':null,
  departure:cards.includes(2)?'departure':cards.includes(3)?'arrival':null};
 const runs=[events,[...events].reverse()].map(order=>{
  const dispatcher=new EventTarget();
  const updates=[];
  for(const type of events){
   const field=callbacks[type];
   if(field)dispatcher.addEventListener(type,()=>updates.push(field));
  }
  const entries=order.map(type=>{
   const count=updates.length;
   dispatcher.dispatchEvent(new Event(type));
   if(updates.length===count)return `${eventNames[type]}の通知が届きましたが、どの欄にも書き込まれませんでした。`;
   const field=updates.at(-1);
   return `${eventNames[type]}の通知が届き、${field===type?'':'まちがって'}${eventNames[field]}欄に書き込まれました。`;
  });
  return {ok:order.length===updates.length&&order.every((event,index)=>event===updates[index]),
   line:`${eventNames[order[0]]}の通知が先に届く場合。 ${entries.join(' ')}`};
 });
 return {ok:runs.every(run=>run.ok),lines:runs.map(run=>run.line)};
}
