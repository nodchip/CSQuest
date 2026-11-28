function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const interactiveSurveyPlot={
 observe:step(["件数は西の10、割合は東の４／20で20％が最も高い","件数の最多は西なので、全便の数に関係なく割合も必ず西が高い","南の遅れは２なので、全便40で割ると最も高い割合になる"],0,["件数は影響のあった便の数、割合は全便のうちの比率を示します。","比較する値と全便の数を分けます。","南は２／40で５％です。"],{caption:"港ごとの運航と遅れ",columns:["港","全便","遅れ"],rows:[["東","20","４"],["西","100","10"],["南","40","２"]]}),
 review:step(["棒で見えるので、どの港にどの値を使ったか記録しない","現在の単位、尺度と表を一緒に変え、同じ記録から計算したことを確かめる","絵を切り替えるが、単位と表は前の値のまま残す"],1,["元の値と見た目の対応を確認します。","見せる方法を変えるときは、単位、尺度、表示する表を値に合わせます。","違う単位なら表示の説明も変えます。"],{caption:"同じデータと違う見方",columns:["部品","確かめること"],rows:[["表示する値","回数か％か。棒に対応する港と数値が分かる"],["表示の範囲","棒の始まる位置と使う尺度を確認"],["別の見方","表からも元の値や割合を読める"]]}),
};
const harborDelays=[
 {port:'東',sailings:20,delays:4},
 {port:'西',sailings:100,delays:10},
 {port:'南',sailings:40,delays:2},
];

export function harborDelayValues(mode){
 return harborDelays.map(row=>({
  ...row,value:mode==='rate'?100*row.delays/row.sailings:row.delays,
 }));
}

export function drawHarborDelayPlot(container){
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='東・西・南の港の遅れ';
 const actions=document.createElement('div');
 actions.className='actions';
 const buttons=[
  ['count','遅れた便の数を表示する'],
  ['rate','遅れた便の割合を表示する'],
 ].map(([mode,label])=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.addEventListener('click',()=>redraw(mode));
  return button;
 });
 const canvas=document.createElement('canvas');
 canvas.width=450;
 canvas.height=132;
 canvas.style.maxWidth='100%';
 canvas.style.height='auto';
 canvas.setAttribute('aria-hidden','true');
 const context=canvas.getContext('2d');
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const table=document.createElement('table');
 const tableCaption=table.createCaption();
 const header=table.createTHead().insertRow();
 const columns=['港','全便','遅れた便','表示中の値'];
 for(const label of columns){
  const cell=document.createElement('th');
  cell.scope='col';
  cell.textContent=label;
  header.append(cell);
 }
 const body=table.createTBody();
 function redraw(mode){
  const rate=mode==='rate';
  const unit=rate?'％':'便';
  const values=harborDelayValues(mode);
  const highest=values.reduce((a,b)=>a.value>b.value?a:b);
  const maximum=highest.value;
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===Number(rate))));
  tableCaption.textContent=rate?'遅れた便の割合':'遅れた便の数';
  body.replaceChildren();
  if(context){
   context.fillStyle='#fff9ea';
   context.fillRect(0,0,450,132);
   context.fillStyle='#30291d';
   context.font='16px sans-serif';
   context.fillText('0',48,125);
  }
  values.forEach(({port,sailings,delays,value},i)=>{
   const row=body.insertRow();
   const name=document.createElement('th');
   name.scope='row';
   name.textContent=port;
   row.append(name);
   for(const label of [sailings,delays,value+unit])row.insertCell().textContent=label;
   if(context){
    const y=8+35*i;
    const width=324*value/maximum;
    context.fillStyle='#30291d';
    context.fillText(port,20,y+22);
    context.fillStyle='#315a50';
    context.fillRect(50,y+5,width,20);
    context.fillStyle='#30291d';
    context.fillText(value+unit,56+width,y+21);
   }
  });
  status.textContent=(rate?'割合':'件数')+'。0'+unit+'から'+maximum+unit+'。最大は'+highest.port+'の'+highest.value+unit+'。';
 }
 actions.append(...buttons);
 figure.append(title,actions,canvas,status,table);
 container.append(figure);
 redraw('count');
}
