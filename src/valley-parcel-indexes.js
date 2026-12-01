import {bplusKeys,createBplusTree,findBplus,insertBplus} from './bplus-tree.js';
import {skipAfterUpdate,skipIndexQuery,skipThresholds} from './document-skip-index.js';
import {bloomKeys,bloomMaybe,bloomQueries,bloomStored} from './bloom-scroll.js';
import {bitmapCombine,bitmapForOrder,bitmapRuns} from './bitmap-postings.js';

const tree=bplusKeys.reduce((current,key)=>insertBplus(current,key).tree,createBplusTree());
const keyRanges={
 caption:'順に並ぶ配送番号の索引',
 columns:['探す範囲','読んだ案内頁・葉の番号','得られた配送番号'],
 rows:[[20,20],[20,50],[25,39]].map(([lo,hi])=>{
  const {pages,found}=findBplus(tree,lo,hi);
  return [lo+'〜'+hi,pages.join('・'),found.join('・')||'なし'];
 }),
};
const skips={
 caption:'束数の最大値で区画を読み飛ばす',
 columns:['束数の条件','候補から外す区画数','本文を読む札','条件に合う札'],
 rows:skipThresholds.map(threshold=>{
  const r=skipIndexQuery(threshold);
  return [threshold+'以上',r.skipped.length,r.candidates.join('・'),r.matches.join('・')];
 }),
};
const after={
 caption:'Bを7束に変更した後に7以上を探す',
 columns:['区画の要約','条件に合うはずの札','索引で見つけた札'],
 rows:[['古い','stale'],['更新済み','fresh']].map(([label,mode])=>{
  const {matches,actual}=skipAfterUpdate(mode);
  return [label,actual.join('・'),matches.join('・')];
 }),
};
const bloom={
 caption:'草の分類札をビットで絞る',
 columns:['探す分類','調べたビットの場所','索引の判定','本文で調べた結果'],
 rows:bloomQueries.map(id=>[
  bloomKeys[id].name,bloomKeys[id].bits.join('・'),
  bloomMaybe(bloomStored,id)?'あるかもしれない':'ない',
  bloomStored.includes(id)?'登録あり':'登録なし',
 ]),
};
const documents={
 a:{parcel:{tags:['冷蔵','速達']}},
 b:{parcel:{tags:['冷蔵']}},
 c:{parcel:{tags:['速達']}},
 d:{parcel:{tags:[]}},
};
const tagPostings=tag=>Object.keys(documents).filter(id=>documents[id].parcel.tags.includes(tag));
const bitmap={
 caption:'配達の入れ子の札を転置索引で探す',
 columns:['条件','本文の札番号','ビット列','連続数で表す'],
 rows:[['冷蔵','cold'],['速達','fast'],['両方','and'],['どちらか','or']].map(([label,id])=>{
  const cold=bitmapForOrder(tagPostings('冷蔵'),'original'),fast=bitmapForOrder(tagPostings('速達'),'original');
  const bits=id==='cold'?cold:id==='fast'?fast:bitmapCombine(cold,fast,id);
  return [label,bits.flatMap((v,i)=>v?['ABCD'[i]]:[]).join('・'),bits.join(''),bitmapRuns(bits).map(run=>run.bit+'×'+run.count).join('・')];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const valleyParcelIndexesTrials={
 tree:single([
  '番号20から50まで全部ほしいので、どの案内頁も順に読み、葉の番号を集めます',
  'B+木で最初の20がある葉を探し、順につながる葉を50までたどります',
  '裏表紙から真ん中の35を探し、ちょうど35がなければ結果は空です',
 ],1,[
  '境目のある案内頁を使えば、最初の番号に近い葉へ進めます。',
  '棚の内側の目印で、どの枝へ行くか分かります。番号が入った枝先に着いたら、隣へ順にたどると20・30・40・50を取り出せます。',
  '区間の端に近い葉から読みます。真ん中の数が登録されていなくても区間の結果は返ります。',
 ],keyRanges),
 skips:single([
  '5束以上を探すとき、最大が3束の区画だけを外し、残りの4札を読んでDとFを返します',
  '最大が6の区画は札が全部6なので、個々の値を読まずにどの札も結果にします',
  '最小が5未満の区画は全部飛ばします',
 ],0,[
  '区画の最大値で足りない区画を飛ばし、残る区画では札の値を確かめます。',
  '最大値だけでは、区画の札のうちどれが該当するかは決まりません。',
  '最小値が小さくても、同じ区画に条件を満たす札がある場合があります。',
 ],skips),
 upkeep:single([
  '古い最大値を使えば、候補に入った札を読み直してBも見つけられます',
  '束数を増やしても札番号が変わらないので、最大値には関係しません',
  '古い最大値ではBの区画を飛ばしてしまいます。新しい最大値を使うか、状態が確認できるまでその区画を読みます',
 ],2,[
  '区画を飛ばした後で他の札を調べても、飛ばした区画のBは見つかりません。',
  '最大値は束数の要約です。札番号が同じでも束数が増えれば見直します。',
  '更新で束数の範囲を裏付ける情報を直します。要約が使えない場合は、その区画を飛ばさずに確かめます。',
 ],after),
 bloom:single([
  '二つのビットが1なら、その分類が必ず登録されています',
  'どれかが0なら候補から外せます。全部1でも別の分類と場所が重なるため、本文を見ます',
  'ビットを見ると分類の名前もその分類の数も分かります',
 ],1,[
  '登録のない薬草も別の分類のビットと重なり、候補に残る例です。',
  'Bloom フィルタでは、候補から外せても、残った候補の存在までは決められません。',
  '複数の分類が同じ場所を使うことがあり、ビットから種類や件数を復元できません。',
 ],bloom),
 inverted:single([
  '冷蔵の札A・Bと速達の札A・Cを、ビット列でANDするとAだけです。連続する0をひとまとめにできます',
  'どちらにもAがあるので、ORを取ってもAだけです',
  '同じビット列の中では、同じ値が離れた場所にあっても一つの連続数としてまとめます',
 ],0,[
  '転置索引は分類から札の番号を引きます。この順でANDを取り、1000は1が一つ、0が三つです。',
  'ORではどちらかにある札を残します。この例ではA・B・Cが残ります。',
  '連続する同じ値だけをまとめます。位置が変わると表す集合も変わります。',
 ],bitmap),
};
