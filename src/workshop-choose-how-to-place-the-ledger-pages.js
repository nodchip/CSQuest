import {allocationFree,hasContiguousSpace} from './file-allocation.js';
import {createFat,fatStep} from './fat-table.js';

const extended=fatStep(createFat(),5);
const freed=[1,3].reduce(fatStep,extended);
const reused=[1,3].reduce(fatStep,freed);

function follow(table,start){
 const blocks=[];
 for(let block=start;Number.isInteger(block) && block>=0 && blocks.length<table.length;block=table[block])blocks.push(block);
 return blocks.join('→');
}

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopChooseHowToPlaceTheLedgerPagesTrials={
 allocate:step([
  "散らばった空きだけでは連続して置けません。連結や索引を使って空く区画に置けます。",
  "空きが五つあれば、どんな並び方でも連続する三つを選べます。",
  "連結割当てで最後の区画へ行くには、どんな場合も先頭に2を足します。",
 ],0,[
  "空きの位置と、離れた場所をつなぐ方法を考えられました。",
  "空きの合計と、連続する部分の長さを分けます。",
  "連結では次に対応する区画の番号を順にたどります。",
 ],{
  caption:"空きが0、2、3、5、6の棚に三つの区画を置く",
  columns:["割当て方法","配置できるか","最後の区画までの調べ方"],
  rows:[
   ['三つを連続して置く',hasContiguousSpace(allocationFree,3)?'置ける':'置けない','位置が分かれば、先頭と差から求める'],
   ['三つをつなげる','置ける','先頭から次の区画を二回たどる'],
   ['索引を別に持つ','置ける','索引から三番目の区画を調べる'],
  ],
 }),
 fileTable:step([
  "Aの区画を増やすには、区画0の次に区画1を必ず使います。",
  "Bの区画を空けて使い直しても、Aの連結の順番をそのまま保てます。",
  "ファイルBの名前を消すと、同じ表にあるファイルAの区画も空きます。",
 ],1,[
  "前の末尾4から、用意した空き5へつなげています。",
  "一つの表が管理する複数のつながりを保てました。",
  "空けるのは、Bの先頭からたどった区画です。",
 ],{
  caption:"FATの模型で、前の区画の次に何があるか",
  columns:["状況","ファイルAの先頭からの順序","ファイルBの元の区画"],
  rows:[
   ['Aが一つ増えたところ',extended,follow(extended.table,extended.heads.B)],
   ['Bを削除して、空けたところ',freed,'1と3は空き'],
   ['別のファイルCへ空きを割り当てたところ',reused,`${follow(reused.table,reused.heads.C)}はCが使用`],
  ].map(([label,state,other])=>[label,follow(state.table,state.heads.A),other]),
 }),
 names:step([
  "どの方式でも、同じ名前のファイルは必ず同一の内容です。",
  "名前とファイルを区別する番号の役割は、常に同じです。",
  "利用者がたどる名前の構造と、ファイルの実体を識別する手段を分けて決めます。",
 ],2,[
  "同じ名前を別のディレクトリで使えることがあります。",
  "名前を変えても、同じ識別子を指す例があります。",
  "名前や位置の情報と、実体の識別を分けられました。",
 ],{
  caption:"ファイルを探すためのディレクトリと識別子",
  columns:["見つけ方や情報","役割","設計で考える点"],
  rows:[
   ["一つの一覧に名前を置く","その名前がどこにあるか一覧から探す","使う名前が増えると衝突や探索が増える"],
   ["ディレクトリを階層に分ける","親の位置から順に、次の名前を探す","別のディレクトリに同じ名前を置ける"],
   ["メタデータの番号や場所","ファイルの中身や割当てを指す手がかり","番号を区別する範囲や、複数の名前から同じ実体を指すかを決める"],
  ],
 }),
 design:step([
  "読取りが順番か離れた位置か、後でどれくらい伸びるかで、配置と索引を選びます。",
  "どんな仕事でも連続して置けば、書き足す場所も無限に確保できます。",
  "名前を探せれば、ファイルの区画を配置する方式は考えなくてよいです。",
 ],0,[
  "使い方に合わせ、後の追加と読む費用を考えられました。",
  "後ろに空きがない場合は、他の範囲を使うか、配置を直します。",
  "名前を探す手順と、ファイル内の区画の位置を探す手順があります。",
 ],{
  caption:"新しい書庫のファイルシステムをどう設計するか",
  columns:["必要な使い方","選びやすい構造","残る費用"],
  rows:[
   ["大きな台帳を長く順番に読む","近い区画をまとめるエクステント","伸びると追加の区画やエクステントが必要"],
   ["よく離れた区画を読む","アクセスする位置を引ける索引","索引を保存し、探して更新する"],
   ["小さな装置で順番に読む","連結割当てや連結割当表","先の位置へ行くときに連結を追う"],
  ],
 }),
};
