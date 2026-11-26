export const harborFormatCards=[
 'ドイツ語のドイツ向け表記（de-DE）を指定する',
 '英語の米国向け表記（en-US）を指定する',
 '小数部を２桁でそろえる',
 '小数部を０桁に丸める',
 '測った数を渡して、表示用の文字列を受け取る',
 '数を渡さず、表示用の文字列を受け取る',
];

const amounts=[1234.5,0,16.75];
const expectedAmounts=['1.234,50','0,00','16,75'];

export function runHarborFormatTrial(cards){
 if([0,2,4].some(i=>cards.includes(i)===cards.includes(i+1))){
  return {ok:false,lines:['地域・小数部・渡す値の選択を一つずつ行いましょう。']};
 }
 const digits=cards.includes(2)?2:0;
 const format=new Intl.NumberFormat(cards.includes(0)?'de-DE':'en-US',{
  minimumFractionDigits:digits,maximumFractionDigits:digits,
 });
 const results=amounts.map(amount=>format.format(cards.includes(4)?amount:undefined));
 return {
  ok:results.every((result,index)=>result===expectedAmounts[index]),
  lines:results.map((result,index)=>`入力 ${amounts[index]}。期待は「${expectedAmounts[index]}」、掲示は「${result}」。`),
 };
}

export const harborBoardCards=[
 '到着の通知に「到着欄を書く」を登録する',
 '到着の通知に「出発欄を書く」を登録する',
 '出発の通知に「出発欄を書く」を登録する',
 '出発の通知に「到着欄を書く」を登録する',
];

const events=['arrival','departure'];
const eventNames={arrival:'到着',departure:'出発'};

export function runHarborBoardTrial(cards){
 if([0,2].some(i=>cards.includes(i)&&cards.includes(i+1))){
  return {ok:false,lines:['通知１種類につき、欄を書く処理を一つ選びましょう。']};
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
   return `${eventNames[type]}の通知 → ${updates.length>count?eventNames[updates.at(-1)]+'欄を書いた':'掲示なし'}`;
  });
  return {ok:order.length===updates.length&&order.every((event,index)=>event===updates[index]),line:entries.join('。')+'。'};
 });
 return {ok:runs.every(run=>run.ok),lines:runs.map(run=>run.line)};
}
