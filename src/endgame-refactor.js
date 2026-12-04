// Finite examples only: each run returns a new array and leaves its input untouched.
const cases={
 structure:[{input:['赤','青']},{input:[]},{input:['青','赤','青']}],
 interface:[{command:'仕分け',input:['赤','青']},{command:'仕分け',input:[]},{command:'仕分け',input:['青','赤','青']}],
 migration:[{command:'仕分け',input:['青','赤']},{command:'整理',input:['青','赤']},{command:'仕分け',input:[]}]
};
export const refactorCases=cases;
export const refactorChoices={structure:['extract','drop','reverse'],interface:['preserve','rename','reverse'],migration:['rename','alias','reverse']};
export function runRefactor(kind,choice,task){
 if(!refactorChoices[kind]?.includes(choice)||!task||!Array.isArray(task.input))return null;
 if(kind!=='structure'){
  const recognized=choice==='rename'?task.command==='整理':kind==='migration'?['仕分け','整理'].includes(task.command):task.command==='仕分け';
  if(!recognized)return {error:'名前が見つかりません'};
 }
 const result=choice==='drop'?task.input.filter(x=>x!=='青'):choice==='reverse'?[...task.input].reverse():choice==='extract'?task.input.reduce((cards,card)=>{cards.push(card);return cards;},[]):[...task.input];
 return {output:result};
}

export function refactorDecisionReason(kind,{selected,trials,done}){
 const tasks=refactorCases[kind];
 if(done)return {
  structure:'写す手順を一か所にまとめても、受け取った札を同じ順に写します。赤と青、札なし、青が二枚の三つを試して、すべてで札の数と順番が保たれました。',
  interface:'これまでの「仕分け」で呼べるので、利用者は呼び方を変えずに済みます。三つの例に同じ順の札を返すため、約束した受け取り方も使えます。',
  migration:'「整理」を加えても「仕分け」を残せば、以前の指示書のまま呼べます。この利用者が使う青・赤の順も保ち、新しい名前からも同じ札を受け取れます。',
 }[kind];
 if(!selected)return 'まだ比べる候補が選ばれていません。候補を決めると、どの名前で呼べて、どんな並びが返るかを試せます。';
 if(trials.length<tasks.length)return `今の候補であと${tasks.length-trials.length}通り試せます。札がない例も含めて、呼び方と戻る順を確かめます。`;
 const failed=tasks.map(task=>({task,result:runRefactor(kind,selected,task)}))
  .find(({task,result})=>result.error||result.output.join('・')!==task.input.join('・'));
 const {task,result}=failed;
 if(result.error)return `以前の名前「${task.command}」を使う人は、その名前を見つけられなくなります。仕組みを変えたあとも、以前の呼び方で機械を動かせる必要があります。`;
 return `「${task.input.join('・')}」を渡すと、以前は同じ並びが戻りました。選んだ候補では「${result.output.join('・') || '札なし'}」が戻るので、以前の使い方と食い違います。`;
}

export function replayRefactor(kind,history){
 const tasks=cases[kind],choices=refactorChoices[kind];if(!tasks||!Array.isArray(history))return null;let selected=null,trials=[],done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action.startsWith('select:')){const id=action.slice(7);if(!choices.includes(id))return null;selected=id;trials=[];continue;}
  const m=/^try:(\d+)$/.exec(action);if(m&&selected){const n=Number(m[1]);if(!tasks[n])return null;if(!trials.includes(n))trials.push(n);continue;}
  if(action==='check'&&selected&&trials.length===tasks.length){const expected=kind==='structure'?'extract':kind==='interface'?'preserve':'alias';if(selected!==expected)return null;done=true;continue;}
  return null;
 }
 return {selected,trials,done};
}
