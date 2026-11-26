const blank='□';
const keep=(symbols,direction,state)=>Object.fromEntries([...symbols].map(symbol=>[symbol,[symbol,direction,state]]));
const carry=(symbol,state)=>({...keep('ab#',1,state),[blank]:[symbol,-1,'return']});

const table={
 seek:{a:['X',1,'carryA'],b:['Y',1,'carryB'],...keep('XY',1,'seek'),'#':['#',-1,'restore']},
 carryA:carry('a','carryA'),
 carryB:carry('b','carryB'),
 return:{...keep('ab#XY',-1,'return'),[blank]:[blank,1,'seek']},
 restore:{X:['a',-1,'restore'],Y:['b',-1,'restore'],[blank]:[blank,1,'done']},
};

export function traceTapeCopy(word,{mark=true,crossDelimiter=true,restore=true,stayInside=false,maxSteps=10000}={}){
 const input=word+'#';
 const tape=new Map([...input].map((symbol,index)=>[index,symbol]));
 let head=0,state='seek',steps=0,status='limit';
 const content=()=>[...tape.values()].join('');
 const rounds=[];
 while(steps<maxSteps){
  if(state==='done'){status='complete';break;}
  const read=tape.get(head)??blank;
  let move=table[state][read];
  if(state==='seek'&&!mark&&(read==='a'||read==='b'))move=[read,1,move[2]];
  if(state.startsWith('carry')&&!crossDelimiter&&read==='#'){status='separator';break;}
  if(state==='seek'&&!restore&&read==='#'){status='sealed-marks';break;}
  if(!move){status='no-rule';break;}
  const [write,direction,next]=move;
  if(stayInside&&head>=input.length&&write!==blank){status='boundary';break;}
  if(write!==blank)tape.set(head,write);
  if(next==='return'&&read===blank)rounds.push(content());
  head+=direction;
  state=next;
  steps++;
 }
 if(state==='done')status='complete';
 return {status,steps,output:content(),head,rounds};
}

export const tapeMarkCards=[
 '未処理の a を読む。X を書き、右へ動き、a を運ぶ状態へ移る',
 '未処理の b を読む。Y を書き、右へ動き、b を運ぶ状態へ移る',
 'X と Y を読む。印はそのままにし、次のマスへ進む',
 'a と b を運ぶとき、もとの印は変えずに残す',
];
export const tapeCarryCards=[
 '運ぶ状態では、区切り # を残して右を調べる',
 '右端の空きに着いたら、運んでいる印を書き、左へ戻る状態に移る',
 '左端の空きに着いたら、一つ右へ進んで次の未処理の印を探す',
 '運ぶ状態で # を見たら、空きを探さずに元の場所へ戻る',
];
export const tapeRestoreCards=[
 '次を探す状態で # に着いたら、左へ進んで X を a、Y を b に戻す',
 '次を探す状態で # に着いたら、X と Y を残したまま止める',
 'X と Y はどちらも a に戻す',
];
export const tapeExtendCards=[
 '右側の空きに書くので、最初にあった印の列より長い結果を置ける',
 '読み書きする位置が同じでも、機械の状態によって次の動きは変わる',
 '元の列が空なら # だけが残り、複写の印は増えない',
 'どの入力でも、一定の回数だけ移動すれば複写を終えられる',
];
const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));

export function runTapeMark(choice){
 const mark=!choice.includes(3);
 if(mark&&!exact(choice,[0,1,2]))return {ok:false,lines:['未処理の a と b、複写済みの X と Y の扱いを選びましょう。']};
 const result=traceTapeCopy('ab',{mark,maxSteps:mark?100:24});
 const lines=result.rounds.map((value,index)=>String(index+1)+' 回目の複写で '+value+'。');
 if(!mark)lines.push('元の先頭が未処理の a のままなので、次に戻っても同じ a を写します。試行は24手で打ち切りました。');

 else lines.push('最初の X は複写済みの a を表します。次は b を Y にして運びます。');
 return {ok:exact(choice,[0,1,2]),lines};
}

export function runTapeCarry(choice){
 if(!choice.length)return {ok:false,lines:['区切りと空きをどう扱うか選びましょう。']};
 const crossDelimiter=!choice.includes(3);
 if(crossDelimiter&&!exact(choice,[0,1,2]))return {ok:false,lines:['区切りの先に進む、右端で印を書く、左端で次の印を探す。それぞれの規則を選びましょう。']};
 const result=traceTapeCopy('ab',{crossDelimiter});
 return {ok:exact(choice,[0,1,2]),lines:[
  crossDelimiter?'区切り # の先に進むと、複写後の帯は '+result.output+'。':'運ぶ途中で # に着きました。まだ右の空きに書いていません。',
  '同じ # でも、運ぶ状態では右へ進み、次を探す状態では左に戻って印を復元します。',
 ]};
}

export function runTapeRestore(choice){
 const result=traceTapeCopy('ab',{restore:choice.includes(0)});
 const output=choice.includes(2)?result.rounds.at(-1).replace(/[XY]/g,'a'):result.output;
 return {ok:exact(choice,[0]),lines:[
  '複写直後の帯は '+result.rounds.at(-1)+'。選んだ復元のあとでは '+output+'。',
  '元の列を残すには、X と Y を区別して戻します。',
 ]};
}

export function runTapeExtend(choice){
 const confined=traceTapeCopy('ab',{stayInside:true});
 return {ok:exact(choice,[0,1,2]),lines:[
  ...['','a','ab','abab'].map(word=>{
   const result=traceTapeCopy(word);
   return word+'# → '+result.output+'（'+result.steps+' 手）。';
  }),
  'ab# の最初の３マスだけに書けるとき、区切りの右で止まり '+confined.output+' が残ります。',
  'この機械は、印を一つ写すたびに末尾と先頭の間を往復します。',
 ]};
}
