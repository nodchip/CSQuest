export const panelPieces=[
 '灯の位置を数値で覚える',
 '図を描く領域を作る',
 '「左へ」「右へ」「出発点へ」のボタンを置く',
 'ボタンが押されたら位置を変え、図と文字を更新する',
 '「左から何番目か」を文字でも表示する',
 '最初の図を一度だけ描き、操作しても描き直さない',
];
export const panelAnswer=[0,1,2,3,4];

const start=1;
const last=4;
export function moveGardenMarker(position,command){
 if(command==='reset')return start;
 if(command==='left')return Math.max(0,position-1);
 if(command==='right')return Math.min(last,position+1);
 return position;
}

export function assembleGardenPanel(selection){
 const pieces=new Set(selection);
 const interactive=pieces.has(0)&&pieces.has(2)&&pieces.has(3);
 const canvas=pieces.has(1);
 const labeled=pieces.has(4);
 const frozen=pieces.has(5);
 const next=interactive?moveGardenMarker(start,'right'):start;
 return {
  ok:selection.length===panelAnswer.length&&panelAnswer.every(index=>pieces.has(index)),
  lines:[
   interactive?'ボタンに、位置の記録を変える処理を結びました。':'押したボタンと、位置を記録して変える処理を結びます。',
   canvas&&!frozen?'描く領域に、今の位置の灯を描きます。':'位置が変わったとき、新しい位置を画面に描けるか確認しましょう。',
   labeled?'今の位置を「左から '+(start+1)+' 番目」のように文字でも表示します。':'絵が見えなくても位置が分かるように文字を添えます。',
   '「右へ」を試したときの位置は、左から '+(next+1)+' 番目です。'+(frozen?' 画面を描き直さないと、灯の絵は元の位置に残ります。':''),
  ],
  plot:{interactive,canvas,labeled,frozen},
 };
}

export const updateSteps=[
 '古い絵を消す',
 '新しい位置を記録する。端から外れる場合は端に止める',
 '記録した位置で絵と文字を更新する',
 'どのボタンが押されたか受け取る',
];
export const updateAnswer=[3,1,0,2];
export const updateAlternateAnswers=[[3,0,1,2]];

export function simulateGardenRedraw(selection){
 let command=null,position=start,drawing=start,label=start,cleared=false;
 const lines=[];
 for(const choice of selection){
  switch(choice){
   case 3:
    command='right';
    lines.push('「右へ」の操作を受け取りました。');
    break;
   case 1:
    position=moveGardenMarker(position,command);
    lines.push('記録した位置は左から '+(position+1)+' 番目です。');
    break;
   case 0:
    drawing=null;
    cleared=true;
    lines.push('前に描いた灯を消しました。');
    break;
   case 2:
    drawing=position;
    label=position;
    lines.push('左から '+(label+1)+' 番目に灯を描き、文字を更新しました。');
    break;
  }
 }
 const ok=[updateAnswer,...updateAlternateAnswers].some(order=>
  selection.length===order.length&&order.every((item,index)=>item===selection[index]));
 lines.push(drawing===null?'最後には灯が描かれていません。':
  '最後は、記録 '+(position+1)+' 番目、図 '+(drawing+1)+' 番目、文字 '+(label+1)+' 番目です。');
 if(!cleared)lines.push('古い絵を消していないので、動く前の灯も残ることがあります。');
 return {ok,lines};
}

export function videoPayloadGbps({width,height,refresh,bits}){
 return width*height*refresh*bits/1e9;
}

const modes=[
 {width:1920,height:1080,refresh:60,bits:24},
 {width:3840,height:2160,refresh:60,bits:24},
 {width:3840,height:2160,refresh:120,bits:24},
];
const modeLabel=({width,height,refresh})=>width+' × '+height+'・'+refresh+' Hz';

export function commonDisplayModes(source,cableLimit,sink){
 return source.filter(mode=>sink.some(candidate=>modeLabel(mode)===modeLabel(candidate)&&mode.bits===candidate.bits)&&
  videoPayloadGbps(mode)<=cableLimit);
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を1枚選びましょう。']};
   }
   return {ok:selection[0]===answer,lines:describe(selection[0])};
  },
 };
}

export const gardenDisplayTrials={
 paint:select([
  '最後に背景を塗れば、先に描いた模型や灯がすべて残る',
  '背景と小道を描き、灯を現在の位置に最後に重ねる',
  '灯は最初に描く。上に絵を描いても灯だけは必ず前に出る',
 ],1,index=>[
  ['不透明な背景で最後に塗ると、先に描いた灯も覆われます。',
   '背景、小道、灯の順に重ねると、小道の上に灯が見えます。',
   'この描画では、重なるところに後で描いた色が出ます。灯も上から覆われます。'][index],
  '無地の板を用意し、小道を描いてから、今いる場所に灯を描きます。',
 ]),
 analog:select([
  '差し口の形をそろえ、絵の伝え方はそのままで送る',
  '古い板の絵の受け口へ、話し声を伝える線をつなぐ',
  '新しい箱が送る絵の印を、古い板の読める形へ直す',
 ],2,index=>[
  ['形だけをそろえても、古い板は届いた絵の印を読めません。',
   '声を届けても、板が絵を描く色や、次の絵に替える合図は届きません。',
   '新しい箱の絵の印を古い板で読める合図に直したので、絵が映ります。'][index],
  '箱から板へどちら向きに直すかと、両方が扱える絵の大きさを確かめます。',
 ]),
 usb:select([
  '絵を送れる箱と、その絵の合図を運べる線を選ぶ',
  '箱の差し口が同じなので、灯を補うだけの線を選ぶ',
  '絵の合図を運ぶ線だけをそろえ、箱は手元にあるものを使う',
 ],0,index=>[
  index===0?'絵を送れる箱と、絵を運べる線がそろいました。板に絵が届きます。':
   '差し口が同じ形でも、箱が絵を送れたり、線が絵を運べたりするとは限りません。',
  '箱が出す合図と、線が運べる合図を説明書で照らし合わせます。',
 ]),
 rate:select(
  ['1920 × 1080・60 Hz','3840 × 2160・60 Hz','3840 × 2160・120 Hz'],1,index=>{
   const rate=videoPayloadGbps(modes[index]);
   return [
    modeLabel(modes[index])+' で、絵を送るには毎秒 '+rate.toFixed(2)+' 目盛り必要です。',
    '絵の細かさを同じ決まりで数え、途中の道具が一秒に送れる量は15目盛りとします。',
    '2つの大きさから高い解像度を選ぶ場合でも、毎秒に送る画面が増えると必要な容量も増えます。',
   ];
  },
 ),
 edid:select(
  ['表示器にない 3840 × 2160・120 Hz を強制する',
   '表示器の記録だけを読み、途中の機器が運べる容量は無視する',
   '表示器が伝えた表示条件と、送信側・途中の機器の条件を一緒に確認する'],2,index=>{
   const allowed=commonDisplayModes(modes,10,modes.slice(0,2));
   return [
    '板の札には映せる絵として '+modes.slice(0,2).map(modeLabel).join(' と ')+' が載っています。',
    '途中の道具は一秒に10目盛り運べます。共通の候補は '+allowed.map(modeLabel).join('、')+' です。',
    ['使えると報告されていない条件では表示できるとは限りません。','表示器が受けられても、途中の機器で渡せる映像には上限があります。',
     '表示器の情報を読み取り、送信側・途中の機器の制約も合わせて表示条件を選びます。'][index],
   ];
  },
 ),
};

export function drawGardenPanel(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent='庭の案内板の試作品';
 figure.append(caption);
 let context=null;
 if(plot.canvas){
  const canvas=document.createElement('canvas');
  canvas.width=275;
  canvas.height=100;
  canvas.className='garden-projection-example';
  canvas.setAttribute('aria-hidden','true');
  context=canvas.getContext('2d');
  figure.append(canvas);
 }
 const status=document.createElement('p');
 if(plot.labeled){
  status.setAttribute('role','status');
  figure.append(status);
 }
 let position=start;
 const paint=()=>{
  if(context){
   const x=37+50*(plot.frozen?start:position);
   context.fillStyle='#fff6db';
   context.fillRect(0,0,275,100);
   context.fillStyle='#796146';
   context.fillRect(22,61,230,4);
   for(let step=0;step<=last;step++)context.fillRect(35+step*50,61,4,12);
   context.fillStyle='#b45521';
   context.beginPath();
   context.arc(x,46,12,0,Math.PI*2);
   context.fill();
  }
  if(plot.labeled)status.textContent='灯は左から '+(position+1)+' 番目です。';
 };
 if(plot.interactive){
  const actions=document.createElement('div');
  actions.className='actions';
  for(const [command,label] of [['left','左へ'],['right','右へ'],['reset','出発点へ']]){
   const button=document.createElement('button');
   button.type='button';
   button.textContent=label;
   button.onclick=()=>{
    position=moveGardenMarker(position,command);
    paint();
   };
   actions.append(button);
  }
  figure.append(actions);
 }
 report.append(figure);
 paint();
}
