import {directoryLookupDirs,directoryLookupNames,directoryLookupResult} from './directory-lookup.js';

const ledgers=Array.from({length:32},(_,index)=>'台帳'+String(index).padStart(2,'0'));
const searched='台帳29';

function orderedComparisons(){
 let left=0,right=ledgers.length-1,comparisons=0;
 while(left<=right){
  const middle=Math.floor((left+right)/2);
  const name=ledgers[middle];
  comparisons++;
  if(name===searched)return comparisons;
  if(name<searched)left=middle+1;
  else right=middle-1;
 }
 return comparisons;
}

function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFollowANameToTheRightLedgerTrials={
 paths:step([
  "名前が薬草なら、どの書庫から見ても同じ番号を持ちます。",
  "置き場所によって同じ名前で別の台帳を指し、別の名前の通り道から同じ台帳を指す場合もあります。",
  "南の書庫で地図が見つからないと、ほかの書庫にも地図がありません。",
 ],1,[
  "北と南の薬草には違う番号が対応します。",
  "名前から識別番号を調べて、別の台帳か同じ台帳か区別できました。",
  "探すディレクトリが違えば、同じ名前が見つかることがあります。",
 ],{
  caption:"同じ名前と同じファイルを区別する",
  columns:["名前を探した場所","探した名前","見つけた識別番号"],
  rows:[
   ['north','herb'],['south','herb'],['north','map'],['shared','map'],['south','map'],
  ].map(([dir,name])=>[
   directoryLookupDirs[dir].name+'の書庫',directoryLookupNames[name],String(directoryLookupResult(dir,name)??'見つからない'),
  ]),
 }),
 indices:step([
  "探す名前が後ろにあるとき、並んだ一覧から範囲を絞ると、この例では比較が30回から4回になります。",
  "名前が順に並んでいなくても、中央で半分にすれば正しく見つかります。",
  "名前を調べる回数が減るということは、どんなファイルでも読み終わる時間は必ず同じです。",
 ],0,[
  "検索の順序が、比較する項目の数を変えると分かりました。",
  "名前の順に並ぶ約束があるので、中央でどちら側か判断できます。",
  "ディレクトリを探す時間と、見つけたファイルを読む時間を分けます。",
 ],{
  caption:"台帳00から台帳31までの一覧で、台帳29を探す",
  columns:["同じ32件の調べ方","比較した名前の数","必要な条件"],
  rows:[
   ['先頭から順に探す',`${ledgers.indexOf(searched)+1}回`,'並び替えなくても使える'],
   ['名前の順に並べ、中央で範囲を半分にする',`${orderedComparisons()}回`,'並びを管理する'],
  ],
 }),
 real:step([
  "名前のハッシュが一致すれば、名前そのものは確かめなくても必ず同じです。",
  "大きい書庫でも、名前の索引は毎回全部を順番に読み直すためだけに使います。",
  "小さい一覧は順に探せます。名前が多い場合は索引で候補を絞り、最後に名前を照合します。",
 ],2,[
  "異なる名前でも同じハッシュになる場合があるので、候補を照合します。",
  "索引を使うと、候補のデータブロックを絞ることができます。",
  "候補の絞り方と、実際の名前を確かめることを区別できました。",
 ],{
  caption:"大きな書庫で、名前と場所を調べる方法",
  columns:["仕組み","見つける流れ"],
  rows:[
   ["小さな一覧","同じディレクトリにある項目を順に見る"],
   ["名前から求めたハッシュによる索引","候補の場所を絞り、候補の名前そのものを照合する"],
   ["Linux ext4のハッシュで分岐する索引","名前が多いディレクトリの索引から候補のデータブロックを調べる"],
  ],
 }),
 updates:step([
  "本文を別の棚へ移したら、利用者に見える名前もすべて別にします。",
  "名前から識別番号、識別番号から本文の場所への対応を分け、変わった方の情報を更新します。",
  "名前を変更しても、以前の名前の探索結果をいつまでも残します。",
 ],1,[
  "置く場所だけが変わり、名前と識別番号をそのままにできる場合があります。",
  "名前と実体の場所の更新を区別し、探す情報をそろえられました。",
  "古い探索結果のままだと、名前の変更が反映されません。",
 ],{
  caption:"ディレクトリで名前を変えたときに更新すること",
  columns:["操作","変える情報","確かめること"],
  rows:[
   ["台帳を別の名前で読めるようにする","ディレクトリの名前と識別番号の対応","参照している台帳が変わったかを照合する"],
   ["本文を別の区画へ移す","識別番号からデータの場所をたどる情報","移動後も正しい本文まで届く"],
   ["名前の探索を速くする控えを使う","名前の変更に応じて古い控えを無効化する","古い名前で間違って別の台帳へ届かない"],
  ],
 }),
};
