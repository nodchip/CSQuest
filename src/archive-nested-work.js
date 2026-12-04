const closeFor={'(':')','[':']'};
const productions=['(S)S','[S]S','','([S)]'];
const standard=productions.slice(0,3);
export const nestRuleCards=['開き括弧は山札の一番上に積む','閉じ括弧に対応する開き括弧が一番上なら取り出す',
 '最後まで読んで山札が空なら通す','山札の途中にあっても、閉じ括弧に対応する開き括弧を取り出す',
 '開き括弧は積まずに読み飛ばす','最後まで読めたら、山札に開き括弧が残っていても通す'];
export const nestGrammarCards=productions.map(part=>part?`S → ${part}`:'S には何も置かない');
export const nestTraceCards=['書き換えの札を使って S を置き換える','巻物の次の括弧と合えば、両方とも取り除く',
 '巻物も山札も空になったら通す','巻物の括弧が合わなければ、巻物の括弧を読み飛ばす',
 'S が出るたびに、巻物と照らし合わせず取り除く','巻物を最後まで読めば、山札に何が残っていても通す'];
export const nestBoundCards=['開き括弧が続いても、必要なだけ積める門なら確認できる',
 '2枚までの門は、3枚目の開き括弧で止まる',
 '丸括弧と角括弧の個数がそれぞれ合っていれば、必ず正しく閉じられる'];

const selected=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const named=word=>word||'空の列';

export function traceNestedStack(word,{deepAccess=false,capacity=Infinity,skipOpen=false,requireEmpty=true}={}){
 const stack=[],steps=[];
 for(const [index,symbol] of [...word].entries()){
  if(Object.hasOwn(closeFor,symbol)){
   if(stack.length===capacity)return {accepted:false,steps,error:`${index+1} 文字目で山札に積めません。`};
   if(!skipOpen)stack.push(symbol);
  }else{
   const found=deepAccess?stack.findLastIndex(open=>closeFor[open]===symbol):stack.length-1;
   if(found<0||closeFor[stack[found]]!==symbol){
  return {accepted:false,steps,error:`${index+1}文字目の ${symbol} に対応する開き括弧が${deepAccess?'':'山札の一番上に'}ありません。`};
   }
   stack.splice(found,1);
  }
  steps.push({symbol,stack:stack.join('')});
 }
 const accepted=!requireEmpty||stack.length===0;
 return {accepted,steps,error:accepted?'':'最後まで読んでも開き括弧が残っています。'};
}

// Each nonempty option has terminals that bound stack expansion by the remaining input.
export function traceNestedGrammar(word,rules=standard){
 const visited=new Set();
 function read(position,stack){
  if(!stack)return position===word.length?[]:null;
  if(stack.replaceAll('S','').length>word.length-position)return null;
  const key=`${position}:${stack}`;
  if(visited.has(key))return null;
  visited.add(key);
  const top=stack[0],tail=stack.slice(1);
  if(top!=='S')return word[position]===top?read(position+1,tail):null;
  for(const right of rules){
   const suffix=read(position,right+tail);
   if(suffix!==null)return [{position,right},...suffix];
  }
  return null;
 }
 const steps=read(0,'S');
 return {accepted:steps!==null,steps:steps??[]};
}

function verdict(accepted){return accepted?'通る':'通らない';}

export function runNestRules(choice){
 if([[0,4],[1,3],[2,5]].some(([a,b])=>choice.includes(a)===choice.includes(b)))return {ok:false,lines:['3つの項目から規則を一つずつ選んでください。']};
 const deepAccess=choice.includes(3),skipOpen=choice.includes(4),requireEmpty=choice.includes(2);
 return {ok:selected(choice,[0,1,2]),lines:['([])','([)]',')(','(()',''].map(word=>{
  const trial=traceNestedStack(word,{deepAccess,skipOpen,requireEmpty});
  return `${named(word)} は${verdict(trial.accepted)}。${trial.error}`;
 }).concat('([]) を左から読んだときの山札は ' + traceNestedStack('([])',{deepAccess,skipOpen,requireEmpty}).steps.map(step=>step.stack||'空').join(' → ') + '。')};
}

export function runNestGrammar(choice){
 const rules=choice.map(i=>productions[i]);
 return {ok:selected(choice,[0,1,2]),lines:[
  ...['([])[]','[()]','()[]','([)]',''].map(word=>`${named(word)} は${verdict(traceNestedGrammar(word,rules).accepted)}。`),
  'S → (S)S では、最初の S が括弧の中、最後の S がその後の並びです。何も置かない決まりを選べば、その S は消えます。',
 ]};
}

export function runNestTrace(choice){
 if([[0,4],[1,3],[2,5]].some(([a,b])=>choice.includes(a)===choice.includes(b)))return {ok:false,lines:['3つの項目から規則を一つずつ選んでください。']};
 const issues=[];
 if(choice.includes(4))issues.push('最初の S を消すと、山札は空になります。巻物の最初の「(」と比べる括弧がありません。');
 if(choice.includes(3))issues.push('合わない括弧を読み飛ばすと、たとえば先頭に余分な「)」がある「)()」を通してしまいます。');
 if(choice.includes(5))issues.push('巻物だけを見て通すと、「(」を読んだ時点で、山札に残った閉じ括弧を見落とします。');
 if(issues.length)return {ok:false,lines:issues};
 const trial=traceNestedGrammar('([])[]');
 return {ok:selected(choice,[0,1,2]),lines:[
  `入力 ([])[] を読む試行です。置き換えの順は ${trial.steps.map(({right})=>right||'何も置かない').join(' → ')}。`,
  '書き換えの札の右側を逆順に積むと、巻物の左から順に比べられます。何も置かない場合は、一番上の S を取るだけです。',
  '巻物の次の括弧と山札の一番上が合えば、両方とも取り除きます。巻物も山札も空になれば通ります。',
 ]};
}

export function runNestBound(choice){
 const word='(([]))',wide=traceNestedStack(word),limited=traceNestedStack(word,{capacity:2});
 return {ok:selected(choice,[0,1]),lines:[
  `${word} を読むと、左から山札の深さは ${wide.steps.map(step=>step.stack.length).join('・')}。必要なだけ積める門では${verdict(wide.accepted)}。`,
  `2枚までの門では${verdict(limited.accepted)}。${limited.error}`,
  '山札の一番上を見れば、正しい順で閉じているか確かめられます。余分な閉じ括弧や、最後に残った開き括弧があれば通しません。',
 ]};
}
