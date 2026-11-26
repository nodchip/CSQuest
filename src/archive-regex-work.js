export const literal=character=>({kind:'literal',character});
export const sequence=(...parts)=>({kind:'sequence',parts});
export const either=(...parts)=>({kind:'either',parts});
export const again=part=>({kind:'star',part});

const [A,B,C,D,E]='ABCDE'.split('').map(literal);
const pair=sequence(C,D);
const choices=either(B,pair);
const letters=either(C,D);
const oneOrMore=sequence(letters,again(letters));
const optionalB=either(B,sequence());
const ambiguous=sequence(A,again(either(B,sequence(B,C))),E);
const unionParts=[A,again(choices),E,choices,again(either(B,C,D))];
const optionalParts=[A,optionalB,oneOrMore,E,again(B),again(letters)];

export const regexUnionCards=['A','(B|CD)*','E','(B|CD)','(B|C|D)*'];
export const regexOptionalCards=['A','B?','[CD]+','E','B*','[CD]*'];
export const regexBranchCards=['次の印は B にできる','次の印は C にできる','次の印は E にできる','次の印は D にできる'];
export const regexScopeCards=[
 '巻物全体を調べるなら、先頭から読み、最後まで読んだところで出口にいるか確かめる',
 '途中の一致も探すなら、各位置で開始の候補を加え、途中で出口に着けるか確かめる',
 '同じ印まで読んで同じ場所に着いた候補は、一つにまとめられる',
 '出口に着く前に、分かれ道で必ず一つに決めなければならない',
];

export function compileScroll(expr){
 const states=[];
 const add=()=>states.push([])-1;
 const connect=(from,to,character=null)=>states[from].push({to,character});
 function build(node){
  const start=add(),end=add();
  if(node.kind==='literal')connect(start,end,node.character);
  if(node.kind==='sequence'){
   let previous=start;
   for(const part of node.parts){
    const child=build(part);
    connect(previous,child.start);
    previous=child.end;
   }
   connect(previous,end);
  }
  if(node.kind==='either')for(const part of node.parts){
   const child=build(part);
   connect(start,child.start);
   connect(child.end,end);
  }
  if(node.kind==='star'){
   const child=build(node.part);
   connect(start,end);
   connect(start,child.start);
   connect(child.end,end);
   connect(child.end,child.start);
  }
  return {start,end};
 }
 return {...build(expr),states};
}

export function scrollEpsilonClosure(states,seeds){
 const marked=new Set(seeds),open=[...marked];
 for(let i=0;i<open.length;i++)for(const {character,to} of states[open[i]]){
  if(character===null&&!marked.has(to)){marked.add(to);open.push(to);}
 }
 return marked;
}

export function advanceScroll(states,active,character,restart=[]){
 const moved=new Set(restart);
 for(const id of active)for(const edge of states[id]){
  if(edge.character===character)moved.add(edge.to);
 }
 return scrollEpsilonClosure(states,moved);
}

export function traceScroll({start,end,states},word,search=false){
 const heads=scrollEpsilonClosure(states,[start]);
 let active=heads,accepted=active.has(end);
 const snapshots=[];
 for(const character of word){
  active=advanceScroll(states,active,character,search?[start]:[]);
  accepted||=active.has(end);
  snapshots.push({character,active:active.size});
 }
 const next=[...new Set([...active].flatMap(id=>states[id].map(edge=>edge.character).filter(ch=>ch!==null)))].sort();
 return {matched:search?accepted:active.has(end),next,snapshots,stateCount:states.length};
}

export function compileScrollCards(mode,indices){
 const parts=mode==='union'?unionParts:optionalParts;
 if(indices.some(i=>!parts[i]))throw new RangeError('規則の札が不正です。');
 return compileScroll(sequence(...indices.map(i=>parts[i])));
}

const matchSet=(choices,expected)=>choices.length===expected.length&&expected.every(i=>choices.includes(i));
const ordered=(choices,expected)=>choices.length===expected.length&&choices.every((i,n)=>i===expected[n]);
const result=matched=>matched?'合う':'合わない';
const list=values=>values.join('・')||'なし';

function runCards(mode,indices){
 if(!indices.length)return {ok:false,lines:['規則を並べてから試しましょう。']};
 const union=mode==='union',words=union?['AE','ABE','ACDE','ABCDE','ACBE','ACDDE','XABE']:['ACE','ABDE','ACDCE','AE','ABE','ABBCE','XACE'];
 const labels=union?regexUnionCards:regexOptionalCards;
 const compiled=compileScrollCards(mode,indices);
 const lines=words.map(word=>`${word} は${result(traceScroll(compiled,word).matched)}。`);
 const note=union?'括弧で B と CD を一組の選択肢にすると、C だけで繰り返すことはできません。':'? は直前の印が０回か１回、+ は１回以上です。角括弧はその中から１文字を選びます。';
 return {ok:ordered(indices,union?[0,1,2]:[0,1,2,3]),lines:[`組み立てた規則 ${indices.map(i=>labels[i]).join(' ')}。巻物全体を調べます。`,...lines,note]};
}
export const runRegexUnion=indices=>runCards('union',indices);
export const runRegexOptional=indices=>runCards('optional',indices);

export function runRegexBranch(selection){
 const machine=compileScroll(ambiguous),afterAB=traceScroll(machine,'AB');
 const continued=afterAB.next;
 const expected=['B','C','E','D'].flatMap((ch,i)=>continued.includes(ch)?[i]:[]);
 const readings=['ABE','ABCE','ABBCE','ABDE'].map(word=>`${word} は${result(traceScroll(machine,word).matched)}。`);
 return {ok:matchSet(selection,expected),lines:[
  `AB を読んだ直後、次に読める印は ${list(continued)} です。`,
  'B を一組として終えた候補は、次の組を読むか最後の E を読めます。BC の途中にいる候補は C を読めます。',
  ...readings,
  `候補の数は ${afterAB.snapshots.map(({character,active})=>`${character} を読んだあと ${active}`).join('、')}。印を読まない矢印もたどり、同じ場所に着いた候補は一つにまとめます。`,
 ]};
}

export function runRegexScope(selection){
 const machine=compileScroll(ambiguous),word='XABCEZ';
 const full=traceScroll(machine,word),inside=traceScroll(machine,word,true);
 return {ok:matchSet(selection,[0,1,2]),lines:[
  `${word} の全体は${result(full.matched)}。巻物の途中を探すと、ABCE が${result(inside.matched)}。`,
  `この模型の通り道には ${inside.stateCount} か所の状態があります。一文字ごとに、同じ状態の候補を一つにまとめるので、調べる状態の数はこの数以下です。`,
  '状態の数が m、巻物の長さが n で、各状態から出る矢印が少なければ、n 文字で O(nm) の手間です。開始の候補を追加しても、同じ文字位置・状態は重ねて調べません。',
 ]};
}
