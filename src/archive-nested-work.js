const closeFor={'(':')','[':']'};
const productions=['(S)S','[S]S','','([S)]'];
const standard=productions.slice(0,3);
export const nestRuleCards=['開く印は山札の一番上に積む','閉じる印に合う開き印が一番上なら取り出す',
 '入力を全部読んで山札が空なら通す','閉じる印に合う開き印が山札の途中にあれば取り出す'];
export const nestGrammarCards=productions.map(part=>part?`S → ${part}`:'S には何も置かない');
export const nestTraceCards=['山札の一番上が S なら、文法の規則で置き換える','一番上が記号なら、入力の次の記号と一致した場合だけ取り除く',
 '入力を読み終えたとき、山札にも読むものが残っていなければ通す','入力と記号が違ったら、入力だけを飛ばして進む'];
export const nestBoundCards=['同じ種類の開き印が続いても、必要なだけ積める山札なら覚えられる',
 '２枚までしか積めない門は、３枚目を必要とする正しい巻物を通せない',
 '丸括弧と角括弧の個数がそれぞれ合っていれば、必ず正しく閉じられる'];

const selected=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const named=word=>word||'空の列';

export function traceNestedStack(word,{deepAccess=false,capacity=Infinity}={}){
 const stack=[],steps=[];
 for(const [index,symbol] of [...word].entries()){
  if(Object.hasOwn(closeFor,symbol)){
   if(stack.length===capacity)return {accepted:false,steps,error:`${index+1} 文字目で山札に積めません。`};
   stack.push(symbol);
  }else{
   const found=deepAccess?stack.findLastIndex(open=>closeFor[open]===symbol):stack.length-1;
   if(found<0||closeFor[stack[found]]!==symbol){
    return {accepted:false,steps,error:`${index+1} 文字目の ${symbol} に対応する印が${deepAccess?'':'山の一番上に'}ありません。`};
   }
   stack.splice(found,1);
  }
  steps.push({symbol,stack:stack.join('')});
 }
 return {accepted:stack.length===0,steps,error:stack.length?'最後まで読んでも開き印が残っています。':''};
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
 if(!choice.length)return {ok:false,lines:['開き印と閉じ印の扱いを選びましょう。']};
 const required=choice.includes(0)&&choice.includes(2),deepAccess=choice.includes(3);
 if(!required||choice.includes(1)===deepAccess)return {ok:false,lines:['開き印・閉じ印・読み終えた場合の規則を一つずつ選びましょう。']};
 return {ok:!deepAccess,lines:['([])','([)]',')(','(()',''].map(word=>{
  const trial=traceNestedStack(word,{deepAccess});
  return `${named(word)} は${verdict(trial.accepted)}。${trial.error}`;
 }).concat('([]) を左から読んだときの山札は ' + traceNestedStack('([])').steps.map(step=>step.stack||'空').join(' → ') + '。',
  deepAccess?'山の途中から開き印を取ると、順序の違う ([)] まで通ってしまいます。':'閉じる操作は、いま一番上にある開き印だけを確認します。')};
}

export function runNestGrammar(choice){
 const rules=choice.map(i=>productions[i]);
 return {ok:selected(choice,[0,1,2]),lines:[
  ...['([])[]','[()]','()[]','([)]',''].map(word=>`${named(word)} は${verdict(traceNestedGrammar(word,rules).accepted)}。`),
  'S → (S)S では、最初の S が括弧の中、最後の S がその後の並びです。何も置かない決まりを選べば、その S は消えます。',
 ]};
}

export function runNestTrace(choice){
 const trial=traceNestedGrammar('([])[]');
 return {ok:selected(choice,[0,1,2]),lines:[
  `入力 ([])[] を読む試行です。置き換えの順は ${trial.steps.map(({right})=>right||'何も置かない').join(' → ')}。`,
  '開き括弧を出すときは、右側の札を逆順に積むと左端から照らし合わせられます。何も置かない場合は、一番上の S を取るだけです。',
  '実際に読む印の札は、巻物の次の一文字と合えば取り除きます。巻物も山札も空なら通ります。',
 ]};
}

export function runNestBound(choice){
 const word='(([]))',wide=traceNestedStack(word),limited=traceNestedStack(word,{capacity:2});
 return {ok:selected(choice,[0,1]),lines:[
  `${word} を読むと、左から山札の深さは ${wide.steps.map(step=>step.stack.length).join('・')}。必要なだけ積める門では${verdict(wide.accepted)}。`,
  `２枚までの門では${verdict(limited.accepted)}。${limited.error}`,
  '山札の上だけを調べれば、閉じ印を読む順を守れます。途中で余る閉じ印や、最後に残る開き印も拒否します。',
 ]};
}
