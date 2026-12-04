const P='P',M='M',R='R',T='T';
const states=[P,M,R,T];
const pair=(from,to)=>from+'/'+to;
const startPair=pair(P,R);
const transitions=[
 {from:P,to:P,letter:'a',push:'X'},{from:P,to:P,letter:'b',push:'Y'},
 {from:P,to:M,letter:'#',push:'Z'},{from:M,to:R,letter:'',pop:'Z'},
 {from:R,to:R,letter:'a',pop:'X'},{from:R,to:R,letter:'b',pop:'Y'},
 {from:R,to:T,letter:'c',push:'C'},{from:T,to:R,letter:'',pop:'C'},
];

export function traceMirrorPda(word){
 let state=P,position=0;
 const stack=[],steps=[];
 for(;;){
  const next=transitions.find(move=>move.from===state&&(!move.letter||move.letter===word[position])&&(!move.pop||move.pop===stack.at(-1)));
  if(!next)break;
  if(next.push)stack.push(next.push);
  else stack.pop();
  state=next.to;
  position+=next.letter.length;
  steps.push({letter:next.letter,state,stack:stack.join('')});
 }
 return {accepted:position===word.length&&state===R&&stack.length===0,steps};
}

function makeRules(){
 const pushes=transitions.filter(move=>move.push),pops=transitions.filter(move=>move.pop);
 const paired=pushes.flatMap(push=>pops.filter(pop=>pop.pop===push.push).map(pop=>({
  left:pair(push.from,pop.to),right:[push.letter,pair(push.to,pop.from),pop.letter].filter(Boolean),
 })));
 const empty=states.map(state=>({left:pair(state,state),right:[]}));
 const split=states.flatMap(from=>states.flatMap(to=>states.map(mid=>({
  left:pair(from,to),right:[pair(from,mid),pair(mid,to)],
 }))));
 return {paired,empty,split};
}
const rules=makeRules();
const grammar=[...rules.empty,...rules.paired,...rules.split];
const variable=label=>label.includes('/');

export function mirrorGrammarAccepts(word,{start=startPair,productions=grammar}={}){
 const size=word.length+1;
 const table=Array.from({length:size},()=>Array.from({length:size},()=>new Set()));
 function matches(parts,i,j,index=0){
  if(index===parts.length)return i===j;
  const head=parts[index];
  if(!variable(head))return i<j&&head===word[i]&&matches(parts,i+1,j,index+1);
  for(let k=i;k<=j;k++)if(table[i][k].has(head)&&matches(parts,k,j,index+1))return true;
  return false;
 }
 let changed;
 do{
  changed=false;
  for(let i=0;i<size;i++)for(let j=i;j<size;j++)for(const {left,right} of productions){
   if(!table[i][j].has(left)&&matches(right,i,j)){
    table[i][j].add(left);
    changed=true;
   }
  }
 }while(changed);
 return table[0][size-1].has(start);
}

const ruleText=({left,right})=>left+' → '+(right.join(' ')||'何も置かない');
const wrongPair={left:startPair,right:['a',startPair,'b']};
const pairOptions=[...rules.paired.filter(rule=>rule.left===startPair),wrongPair];
const splitOptions=[
 {left:startPair,right:[startPair,pair(R,R)]},
 {left:startPair,right:[pair(P,M),pair(R,R)]},
 {left:startPair,right:[pair(R,R),startPair]},
];
export const mirrorStartCards=[
 'P/R：入口Pで読み始め、出口Rで読み終えたときに山札を元の枚数に戻す',
 'P/M：入口Pで読み始め、区切りの部屋Mで読み終えたときに山札を元の枚数に戻す',
 'P/P：入口Pで読み始め、入口Pで読み終えたときに山札を元の枚数に戻す',
];
export const mirrorPairCards=pairOptions.map(ruleText);
export const mirrorSplitCards=splitOptions.map(ruleText);
export const mirrorCompareCards=[
 '外側の規則を作るときは、同じ種類の札を積む動きと取り出す動きを組にする',
 '二つの部分をつなぐには、前半の終わりと後半の始まりを同じ状態にそろえる',
 '始めと終わりが同じ場所なら、印を読まず山札にも触れず、その場にとどまる決まりを作れる',
 'a と b の数が合っていれば、山札から違う種類の札を取り出す規則も使える',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const named=word=>word||'空の列';
const verdict=value=>value?'通る':'通らない';

export function runMirrorStart(choice){
 const start=[startPair,pair(P,M),pair(P,P)][choice[0]];
 if(!start)return {ok:false,lines:['入口から出口までを表す札を一つ選びましょう。']};
 return {ok:exact(choice,[0]),lines:['','#','ab#ba'].map(word=>'選んだ札が '+start+' のとき、'+named(word)+'は門を'+verdict(mirrorGrammarAccepts(word,{start}))+'。')};
}

export function runMirrorPairs(choice){
 const productions=[...rules.empty,...choice.map(i=>pairOptions[i])];
 return {ok:exact(choice,[0,1,2]),lines:[
  ...['#','a#a','b#b','ab#ba','a#b','ab#ab'].map(word=>word+' は選んだ規則で'+verdict(mirrorGrammarAccepts(word,{productions}))+'。'),
  '区切り # で積んだ Z は、印を読まずにすぐ取り出せます。M/M では、印を何も置かずその場にとどまれます。',
 ]};
}

export function runMirrorSplit(choice){
 const selected=splitOptions[choice[0]];
 if(!selected)return {ok:false,lines:['つなぎ目の状態が同じになる規則を一つ選びましょう。']};
 const productions=[...rules.empty,...rules.paired,selected];
 return {ok:exact(choice,[0]),lines:[
  ...['#','#c','a#ca','c#'].map(word=>word+' は選んだ規則で'+verdict(mirrorGrammarAccepts(word,{productions}))+'。'),
  '# の後は状態 R にいます。c を読んで札 C を積み、印を読まずに C を取ると R に戻れます。',
 ]};
}

export function runMirrorCompare(choice){
 const example='ab#ba',trial=traceMirrorPda(example);
 const steps=trial.steps.map(step=>(step.letter||'印を読まず')+' → '+step.state+'（'+(step.stack||'空')+'）');
 return {ok:exact(choice,[0,1,2]),lines:[
  example+' を門で読むと '+steps.join('、')+'。',
  ...[example,'ab#ab','a#ca','#cc','##'].map(word=>word+' は門で'+verdict(traceMirrorPda(word).accepted)+'。文法で'+verdict(mirrorGrammarAccepts(word))+'。'),
  '文法の左側は始まりと終わりの状態を覚え、右側はその間に読める印を組み立てます。',
 ]};
}
