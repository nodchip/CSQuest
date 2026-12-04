export const invariantInputs=[['赤','青','赤'],[]];
export const proofCards=[
 '初めは i=0、c=0。先頭0枚の赤も0枚です。',
 'i＜n なら i を1増やしても i≤n。次が赤なら c も1増やすので、先頭 i 枚の赤を数えています。',
 'i=n で止まるので、c はすべての札に含まれる赤の数です。',
 '残り n−i は整数で0以上。繰り返す前は正で、毎回1減るため、いつか終了します。'
];

export function invariantDecisionReason(kind,progress,action){
 if(kind==='trace'){
  if(progress.done)return '札のない列は、めくる操作を一度も行わないので、最初の0枚がそのまま答えです。3枚の列では赤い札をめくった2回だけ数が増えました。';
  const left=invariantInputs[progress.scene].length-progress.i;
  if(left)return `まだ${left}枚めくっていません。その中に赤い札があれば、ここで確かめると答えから漏れます。`;
  return '青い札をめくったときは、赤の枚数を増やしませんでした。3枚すべてをめくったので、いまの赤2枚が列全体の答えです。';
 }
 if(kind==='compare'){
  if(progress.done)return `最後に残った札も赤です。最後まで数えた仕掛けは${progress.correctCount}枚、1枚手前で止めた仕掛けは${progress.wrongCount}枚で、残した札のぶんだけ少なくなりました。`;
  const correctLeft=invariantInputs[0].length-progress.correct,wrongLeft=invariantInputs[0].length-1-progress.wrong;
  return correctLeft?`最後までめくる仕掛けに、まだ${correctLeft}枚残っています。最後の赤い札まで進むと二つの差が見えます。`:
   `先に止まる仕掛けも、あと${wrongLeft}枚めくれます。その決まりでどこまで数えるかを確認してください。`;
 }
 if(progress.done)return '初めに数が合っていれば、1枚ずつ同じ決まりで数えるたびに合ったままです。毎回残りが1枚減るので、やがて全てをめくり、その時の赤の数を答えにできます。';
 const current=progress.proof.length;
 if(action==='check')return `理由の札はあと${proofCards.length-current}枚あります。今の列で、次に確かめる場面を説明する札を選んでください。`;
 const picked=Number(action.split(':')[1]);
 const roles=['最初の0枚','1枚めくった直後','すべてめくり終えたとき','いつか必ず止まる理由'];
 return `選んだ札は「${roles[picked]}」の説明です。いま組み立てているのは「${roles[current]}」の説明です。`;
}

export function replayInvariant(kind,history){
 if(!['trace','proof','compare'].includes(kind)||!Array.isArray(history))return null;
 let scene=0,i=0,c=0,correct=0,wrong=0,proof=[],done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(kind==='trace'){
   const seq=invariantInputs[scene];
   if(action==='step'&&i<seq.length){if(seq[i]==='赤')c++;i++;continue;}
   if(action==='reset'){i=0;c=0;continue;}
   if(action==='check'&&i===seq.length){scene++;if(scene===invariantInputs.length)done=true;else{i=0;c=0;}continue;}
   return null;
  }
  if(kind==='proof'){
   const card=/^card:([0-3])$/.exec(action);
   if(card&&Number(card[1])===proof.length){proof.push(Number(card[1]));continue;}
   if(action==='reset'){proof=[];continue;}
   if(action==='check'&&proof.length===proofCards.length){done=true;continue;}
   return null;
  }
  const seq=invariantInputs[0];
  if(action==='step-wrong'&&wrong<seq.length-1){wrong++;continue;}
  if(action==='step-correct'&&correct<seq.length){correct++;continue;}
  if(action==='reset'){wrong=0;correct=0;continue;}
  if(action==='check'&&wrong===seq.length-1&&correct===seq.length){done=true;continue;}
  return null;
 }
 return {scene,i,c,proof,wrong,correct,wrongCount:invariantInputs[0].slice(0,wrong).filter(x=>x==='赤').length,correctCount:invariantInputs[0].slice(0,correct).filter(x=>x==='赤').length,done};
}
