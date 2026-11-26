const job=word=>({word,cursor:0,status:'current'});
function inspect(job,{decide=false}={}){
 if(job.status!=='current')return;
 const {word,cursor}=job;
 if(cursor===word.length){
  if(word.endsWith('b'))job.status='accept';
  else job.status=decide?'reject':'wait';
 }else{
  job.cursor++;
  if(word[cursor]==='a'&&cursor>0&&word[cursor-1]==='a')job.status='accept';
 }
}

export function checkScroll(word,steps,decide=false){
 const entry=job(word);
 for(let index=0;index<steps;index++)inspect(entry,{decide});
 return entry.status;
}

export function scrollCandidate(index){
 return (index+1).toString(2).slice(1).replaceAll('0','a').replaceAll('1','b');
}

export function listScrolls(rounds,{mode='fair'}={}){
 const pending=[],listed=[],history=[];
 let nextIndex=0,serial;
 for(let round=1;round<=rounds;round++){
  if(mode==='fair')pending.push(job(scrollCandidate(nextIndex++)));
  else{
   if(!serial||serial.status==='accept')serial=job(scrollCandidate(nextIndex++));
   pending[0]=serial;
  }
  const found=[];
  for(const entry of pending){
   inspect(entry);
   if(entry.status==='accept')found.push(entry.word);
  }
  listed.push(...found);
  if(mode==='fair')for(let i=pending.length-1;i>=0;i--)if(pending[i].status==='accept')pending.splice(i,1);
  history.push({round,added:scrollCandidate(nextIndex-1),found});
 }
 return {listed,history};
}

const grammar=[
 ['S','LQGR'],['G','aG'],['G','bG'],['G',''],
 ['Qaa','aaH'],['QbR','bHR'],['Qa','aQ'],['Qb','bQ'],
 ['Ha','aH'],['Hb','bH'],['HR','K'],['aK','Ka'],['bK','Kb'],['LK',''],
];
const archiveSteps=[grammar[5],grammar[10],grammar[12],grammar[6]];

export function listedGrammarTrace(target){
 const queue=['S'],prev=new Map([['S',null]]);
 for(let index=0;index<queue.length;index++){
  const word=queue[index];
  if(word===target){
   const path=[];
   for(let current=target;current!==null;current=prev.get(current))path.push(current);
   return path.reverse();
  }
  for(const [left,right] of grammar){
   for(let at=word.indexOf(left);at>=0;at=word.indexOf(left,at+1)){
    const next=word.slice(0,at)+right+word.slice(at+left.length);
    // The example never removes letters a or b, so every terminal prefix is preserved.
    const letters=next.replaceAll(/[A-Z]/g,'');
    if(target.startsWith(letters)&&!prev.has(next)){prev.set(next,word);queue.push(next);}
   }
  }
 }
 return null;
}

export const listingRecognizeCards=[
 '受理した巻物は帳面に載せられる',
 '判定器なら、受理か拒否かを答えて必ず止まる',
 '決めた手数で受理しなければ、その巻物は必ず対象外と判断する',
 '認識器では、対象外の巻物の処理が止まらないこともある',
];
export const listingScheduleCards=[
 '空の列から始め、短い列から長い列へ、同じ長さなら a を先に並べる',
 '先の巻物が止まるまで待ち、それから次の巻物を始める',
 '一巡ごとに、候補を新しく一つ追加する',
 '調べている巻物を一巡につき一手ずつ進め、受理した巻物を帳面に載せる',
];
export const listingSearchCards=[
 '五巡で見つからなければ、帳面に載ることはないと判断する',
 '帳面に巻物が載るたび、探す列と一致するか確認する',
 '探す列が現れたら受理する。現れない間は調べ続ける',
 '列は必ず短い順に帳面に載るので、長い列が現れたら探すのをやめる',
];
export const listingGrammarCards=archiveSteps.map(([left,right])=>left+' → '+right);

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const named=word=>word||'空の列';
const stateLabel={current:'調査中',wait:'受理せず続く',accept:'受理',reject:'拒否して停止'};

export function runListingRecognize(choice){
 return {ok:exact(choice,[0,1,3]),lines:[
  ...['b','aa','ba',''].map(word=>named(word)+'は、５手で認識器が '+stateLabel[checkScroll(word,5)]+
   '。同じ条件を調べる判定器は '+stateLabel[checkScroll(word,5,true)]+'。'),
  '待ち時間だけで、ほかの巻物も受理されないと判断することはできません。',
 ]};
}

export function runListingSchedule(choice){
 if(!choice.length)return {ok:false,lines:['候補を出す順番と調べる方法を選びましょう。']};
 const mode=choice.includes(1)?'serial':'fair';
 if(mode==='fair'&&!exact(choice,[0,2,3]))return {ok:false,lines:['候補を一つずつ追加し、止まっていない処理を進める規則を選びましょう。']};
 const {history,listed}=listScrolls(9,{mode});
 const lines=history.map(({round,added,found})=>String(round)+' 巡目。'+
  (mode==='fair'?'追加は '+named(added):'調べているのは '+named(added))+'。'+
  (found.length?'掲載は '+found.map(named).join('・')+'。':''));
 lines.push(listed.length?'帳面に載った順は '+listed.join('・')+'。':'空の列を待ち続けるので、b を調べ始められません。');
 return {ok:exact(choice,[0,2,3]),lines};
}

export function runListingSearch(choice){
 const early=listScrolls(5).listed,late=listScrolls(10).listed;
 const later=listScrolls(22).history;
 const printed=word=>later.find(row=>row.found.includes(word)).round;
 return {ok:exact(choice,[1,2]),lines:[
  '５巡の時点で bb は'+(early.includes('bb')?'見つかった。':'まだ見つからない。'),
  '10巡の時点で bb は'+(late.includes('bb')?'帳面に見つかった。':'まだ見つからない。'),
  '10巡の時点で ba は'+(late.includes('ba')?'帳面に見つかった。':'掲載を待っています。'),
  'aaaa は '+printed('aaaa')+' 巡目、より短い bbb はその後の '+printed('bbb')+' 巡目に載ります。',
 ]};
}

export function runListingGrammar(choice){
 if(!choice.length)return {ok:false,lines:['使う書き換えを順に選びましょう。']};
 let word='LQbR';
 const lines=[];
 for(const index of choice){
  const [left,right]=archiveSteps[index];
  if(!word.includes(left)){
   lines.push(word+' には '+left+' が現れていません。');
   return {ok:false,lines};
  }
  const next=word.replace(left,right);
  lines.push(word+' → '+next+'。');
  word=next;
 }
 const ok=choice.length===3&&choice.every((value,index)=>value===index);
 if(ok)lines.push(word+' → b。最後の LK を消すと、小文字だけが残ります。');
 return {ok,lines};
}
