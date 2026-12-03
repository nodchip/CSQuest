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
  if(Object.hasOwn(frame.values,'oil'))return [path.join(' → '),String(frame.values.oil)];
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
  rows.push([event,stack.map(entry=>entry.name).join(' → ')||'空',String(value)]);
 }
 stack.push({name:'outer',n:input,return:'main'});
 record('main から outer へ',input);
 stack.push({name:'inner',n:stack.at(-1).n,return:'outer'});
 record('outer から inner へ',stack.at(-1).n);
 const inner=stack.pop();
 const result=inner.n+1;
 record(inner.return+' に復帰',result);
 const outer=stack.pop();
 record(outer.return+' に復帰',result+2);
 return rows;
}
const execution={
 caption:'同じCの関数が呼ぶ枠と戻る順',
 columns:['進んだ場所','頼んだ仕事を記録した枠の並び','渡した値か、今戻った値'],
 rows:traceCalls(3),
};
const native={
 caption:'Windows x86-64 の見本で、枠の基準の場所を確かめる',
 columns:['命令（抜粋）','何を表すか'],
 rows:[
  ['push rbp ／ lea rbp, [rsp + 48]','呼ぶ前のrbpを保ち、自分の枠を見る基準を作る'],
  ['mov dword ptr [rbp - 4], ecx','レジスタで受け取った渡す値を枠の場所に写す'],
  ['call inner','制御を渡し、呼んだ次の命令を戻り先として保存'],
  ['mov dword ptr [rbp - 8], eax','戻った結果を自分の枠へ受け取る'],
  ['add rsp, 48 ／ pop rbp ／ ret','この枠を戻し、保存した戻り先から続ける'],
 ],
};
function makeReader(input){return {read:state=>state.oil,environment:{oil:input}};}
const escaped=makeReader(10);
const lifetime={
 caption:'呼び出しを出たあとに残すもの',
 columns:['使うとき','手がかり','何が必要か'],
 rows:[
  ['この関数を呼んでいる間だけ渡す値を読む','受け取り口の値を受け取った枠','戻ったらこの枠を返せる'],
  ['返したreadを次の仕事で使う','readと一緒に残した環境','元の呼び出しのあとも '+escaped.read(escaped.environment)+' を読む情報が必要'],
  ['返したreadを使う相手がいなくなった','根からの参照を確認','不要になった環境は回収できる'],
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
  'inner に制御を渡すと、まだ必要でも outer の枠を片付けます。',
 ],0,[
  '呼ぶとき枠を積み、戻るとき一番上の枠を外します。',
  'inner は outer の途中で呼び出されたので、まず outer に戻ります。',
  'outer は途中の状態と復帰先を保ち、inner が戻るまで枠を使います。',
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
  'この見本では、手順を書いた部屋にある outer の10を読み、仕事が済んだら helper で頼んだ場所の続きに戻ります。',
 ],chains),
 lifetime:single([
  '関数から戻ったあとも関数の環境を使うなら、その情報だけを長く使える場所に置けます。必要な関数がなくなれば回収できます。',
  '返した関数は元の枠を必ずそのまま保持し、その枠は永久に回収できません。',
  '呼び出しが終わったら、次の仕事で使う環境もすべて消します。',
 ],0,[
  '枠を外せる時点と、その枠で作った値が不要になる時点を分けます。',
  '必要な環境を別に残せる実装があります。使う場所がなくなれば、環境も片付けられます。',
  '次の呼び出しで必要な情報が消えると、返した関数を正しく実行できません。',
 ],lifetime),
};
