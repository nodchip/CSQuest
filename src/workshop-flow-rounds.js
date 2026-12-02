const blocks={
 start:{next:['test'],many:[],uses:[],defines:['x']},
 test:{next:['body','end'],many:['start','body'],uses:['n'],defines:[]},
 body:{next:['test'],many:['test'],uses:['n','x'],defines:['n','x']},
 end:{next:[],many:['test'],uses:['x'],defines:[]},
};
const names={start:'初期化',test:'条件',body:'繰返し',end:'終了'};
const union=sets=>[...new Set(sets.flat())].sort();
export function createFlowFacts(){
 return Object.fromEntries(Object.keys(blocks).map(name=>[name,{in:[],out:[]}]));
}
export function sweepFlow(backward,facts){
 const keys=Object.keys(blocks);
 const sequence=backward?keys.toReversed():keys;
 let changed=false;
 for(const name of sequence){
  const {next,many,uses,defines}=blocks[name];
  let incoming,outgoing;
  if(backward){
   outgoing=union(next.map(to=>facts[to].in));
   incoming=union([uses,outgoing.filter(value=>!defines.includes(value))]);
  }else{
   incoming=union(many.map(from=>facts[from].out));
   outgoing=defines.includes('x')?[names[name]+'の定義']:incoming;
  }
  changed ||= incoming.join()!==facts[name].in.join()||outgoing.join()!==facts[name].out.join();
  facts[name]={in:incoming,out:outgoing};
 }
 return changed;
}
function solve(backward){
 const facts=createFlowFacts();
 const rounds=[];
 let changed;
 do{
  changed=sweepFlow(backward,facts);
  rounds.push(facts.test.in.join('、')||'空');
 }while(changed);
 return {facts,rounds};
}
const forward=solve(false),backward=solve(true);
const view=items=>items.join('、')||'空';
const reach={
 caption:'x のどの定義が、その位置まで上書きされずに届くか',
 columns:['場所','最初に届く定義','次へ渡す定義'],
 rows:Object.entries(forward.facts).map(([name,entry])=>[names[name],view(entry.in),view(entry.out)]),
};
const life={
 caption:'現在の値が後で使われるとき、その値は生存している',
 columns:['場所','入るときに必要な名前','出るときに必要な名前'],
 rows:Object.entries(backward.facts).map(([name,entry])=>[names[name],view(entry.in),view(entry.out)]),
};
const rounds={
 caption:'繰返しの戻り道から届く定義を、変化がなくなるまで調べる',
 columns:['一巡する回数','条件に届く x の定義'],
 rows:forward.rounds.map((values,i)=>[String(i+1),values]),
};
const direction={
 caption:'調べたいことによって、情報を伝える向きが変わる',
 columns:['問題','情報を集める向き','根拠'],
 rows:[
  ['到達定義','前のブロックから次のブロックへ','前に作った値が、後で届くか'],
  ['生存変数','次のブロックから前のブロックへ','後で使う値を、前の時点で残す必要があるか'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFlowRoundsTrials={
 reach:step([
  '繰返しや分岐に入る可能性があっても、x は初めに決めた値だけが届きます。',
  '条件に届く x は、初期化で決めた値か、前の繰返しで書いた値です。繰返しで書くと古い定義を上書きします。',
  'x の定義を探すときは、後のブロックで新しく決まる値だけを逆向きに持ってきます。',
 ],1,[
  '以前の繰返しで書いた値も戻り道から届きます。',
  '二つの道の定義を合わせ、上書きするブロックでは新しく決めた定義を使いました。',
  '現在の位置に届くのは、以前に決めた値です。',
 ],reach),
 life:step([
  '後から使う値を知るため、終了の使用を前へ伝えます。初期化の前は x の古い値を保たなくてよいです。',
  '終了では x を読むので、終了から出た後にも同じ x をずっと保つ必要があります。',
  'x は初期化で書くので、その前から古い x も使います。',
 ],0,[
  'どこで使うかを後から前へ調べ、上書きの前には古い値が要らないと判断できました。',
  'この例は終了の後には命令がないので、終了の中で使う値と出た後を分けます。',
  '初期化は古い x を読まず、新しい x を作ります。',
 ],life),
 rounds:step([
  '一巡したら、戻り道から新しい定義が届いても解析を必ず終えます。',
  '同じ結果が二度続いても、固定の集合では決して終わりません。',
  '繰返しで定義を調べ直し、どこにも新しい変化がない巡回で終えます。',
 ],2,[
  '戻り道で情報が増える場合は、次の一巡も必要です。',
  'この模型では候補が有限で、変化がなくなれば更新を終えられます。',
  '戻り道を含めた情報が安定するまで調べられました。',
 ],rounds),
 direction:step([
  'どちらの解析も、値を一度も使わない場所からだけ始めます。',
  '定義が次の場所へ届くかは前向き、後で使う値を前で保つかは後向きに調べます。',
  'どちらの解析も、以前に書いた値を後へ伝えるだけで分かります。',
 ],1,[
  '必要な情報が、前の定義か後の使用かを考えます。',
  '同じ矢印を、必要な情報に応じて別の向きにたどれました。',
  '生存しているかは、後でその値を使うかで決まります。',
 ],direction),
};
