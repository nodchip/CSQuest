const deskNames={outside:'入口の机',outer:'中の机',helper:'仕事を頼んだ机',read:'油を読む仕事',inner:'奥の机',main:'入口の机'};
const frames={
 outside:{parent:null,caller:null,values:{oil:100}},
 outer:{parent:'outside',caller:'outside',values:{oil:10}},
 helper:{parent:'outside',caller:'outer',values:{oil:1}},
 read:{parent:'outer',caller:'helper',values:{}},
};
function lookup(kind){
 const path=[];
 let id='read';
 while(id!==null){
  path.push(id);
  const frame=frames[id];
  if(Object.hasOwn(frame.values,'oil'))return [path.map(place=>deskNames[place]).join(' → '),String(frame.values.oil)];
  id=frame[kind];
 }
}
const chains={
 caption:'制御が戻る先と、名前を探す先を分ける',
 columns:['リンクをどうたどるか','read からたどる枠','最初に見つけた oil'],
 rows:[
  ['手順を書いた外側の部屋へ向かう札',...lookup('parent')],
  ['仕事を頼んだ順（比較用）',...lookup('caller')],
 ],
};
function traceCalls(input){
 const stack=[],rows=[];
 function record(event,value){
  rows.push([event,stack.map(entry=>deskNames[entry.name]).join(' → ')||'空',String(value)]);
 }
 stack.push({name:'outer',n:input,return:'main'});
 record('入口の机から中の机へ',input);
 stack.push({name:'inner',n:stack.at(-1).n,return:'outer'});
 record('中の机から奥の机へ',stack.at(-1).n);
 const inner=stack.pop();
 const result=inner.n+1;
 record(deskNames[inner.return]+'に戻る',result);
 const outer=stack.pop();
 record(deskNames[outer.return]+'に戻る',result+2);
 return rows;
}
const execution={
 caption:'三つの机で仕事を頼み、控えを使って戻る',
 columns:['進んだ場所','頼んだ仕事を記録した枠の並び','渡した値か、今戻った値'],
 rows:traceCalls(3),
};
const native={
 caption:'机の目印、頼んだ仕事、戻る場所を控える',
 columns:['使う札','何を表すか'],
 rows:[
  ['机の札を置く','頼んだ人の机を控え、自分の机に目印を置く'],
  ['受け取った数を控える','受け取った数を自分の作業皿に書く'],
  ['奥の机へ頼む','今の仕事の続きを覚えて、奥の机へ頼む'],
  ['答えを控える','奥の机から届いた数を自分の作業皿へ写す'],
  ['続きの仕事へ戻す','作業皿を片づけ、頼んだ人の控えにある続きへ渡す'],
 ],
};
function makeReader(input){return {read:state=>state.oil,environment:{oil:input}};}
const escaped=makeReader(10);
const lifetime={
 caption:'呼び出しを出たあとに残すもの',
 columns:['使うとき','手がかり','何が必要か'],
 rows:[
  ['いま頼まれた仕事で使う数','受け取り口の値を受け取った枠','仕事を終えたら作業皿を返せる'],
  ['次の係にも油を読む仕事を頼む','油を読む指示と、その指示が使う控え','前の仕事を終えたあとも '+escaped.read(escaped.environment)+' を読む情報が必要'],
  ['油を読む指示を使う人がいなくなった','もうその控えを読む人がいないか見る','もう使わない控えを片づけられる'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCallFramesTrials={
 stack:single([
  'inner が4を返すと outer の呼び出した次の位置へ戻ります。outer は2を足し、6を main へ返します。',
  'inner が4を返すと、outer を通らず main の次の作業へ戻ります。',
  'inner に制御を渡すと、まだ必要でも outer の枠を片づけます。',
 ],0,[
  '呼ぶとき枠を積み、戻るとき一番上の枠を外します。',
  '奥の机へ頼んだのは中の机です。まずそこへ答えを返します。',
  '中の机は奥から答えが届くまで、作業皿に控えを残します。',
 ],execution),
 native:single([
  'レジスタに置いた数を戻り先として使い、数の値に応じて実行する命令を決めます。',
  'この出力ではrbpを枠の基準にします。callで保存した位置と、レジスタで受け取った数は役割が違います。',
  'どの道具も、渡す数と戻る場所を必ず同じ番地に置く',
 ],1,[
  '渡す値は計算の材料です。戻り先は計算を続ける命令の場所です。',
  '枠を調べる基準、渡す値の置き場、呼び出し後に戻る位置を見分けられました。',
  'この見本の作業台では、受け取る札と戻り先を置く場所が決まっています。別の台を使う時は、その台の決まりを確かめます。',
 ],native),
 chains:single([
  '変数を読んで値を返すとき、どちらも必ず helper の oil を使います。',
  'read を呼んだ helper には戻れません。read は outer の中に定義されているからです。',
  '制御は呼び出した helper に戻ります。oil は read の定義を囲む outer の環境から読みます。',
 ],2,[
  '戻る順と名前を探す順は同じとは限りません。',
  '実行を続ける場所は実際の呼び出しで決まり、名前の探索は定義で決まります。',
  '指示を書いた中の机にある10を読みます。答えは仕事を頼んだ机へ返します。',
 ],chains),
 lifetime:single([
  '関数から戻ったあとも関数の環境を使うなら、その情報だけを長く使える場所に置けます。必要な関数がなくなれば回収できます。',
  '返した関数は元の枠を必ずそのまま保持し、その枠は永久に回収できません。',
  '呼び出しが終わったら、次の仕事で使う環境もすべて消します。',
 ],0,[
  '枠を外せる時点と、その枠で作った値が不要になる時点を分けます。',
  '必要な環境を別に残せる実装があります。使う場所がなくなれば、環境も片づけられます。',
  '次の呼び出しで必要な情報が消えると、返した関数を正しく実行できません。',
 ],lifetime),
};
