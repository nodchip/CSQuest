import {bigramCount,bigramDocuments,bigramScore,wordDocuments} from './word-index.js';
import {frequencyVector,vectorSimilarity} from './word-vectors.js';
import {skipgramState,skipgramWords} from './skipgram-embedding.js';
import {negativeChoices,negativeState} from './negative-sampling.js';

const pairs={
 caption:'隣り合う二語の得点',
 columns:['巻物','順に読んだ語','月の次が草の回数','TF-IDF'],
 rows:Object.entries(bigramDocuments).map(([id,words])=>[
  id.toUpperCase(),words.join('・'),bigramCount(words,['月','草']),bigramScore(id),
 ]),
};
const trigram=['月','草','月'];
const countTrigram=words=>words.filter((_,i)=>trigram.every((word,j)=>words[i+j]===word)).length;
const trigrams={
 caption:'隣り合う語を二語または三語で数える',
 columns:['巻物','順に読んだ語','月・草の回数','月・草・月の回数'],
 rows:Object.entries(bigramDocuments).map(([id,words])=>[
  id.toUpperCase(),words.join('・'),bigramCount(words,['月','草']),countTrigram(words),
 ]),
};
const embeddings={
 caption:'周りの語を変えたときの予測',
 columns:['近くにあった手本の語','学習前の手本の予測','三回更新した後の予測'],
 rows:Object.entries(skipgramWords).slice(0,2).map(([target,word],index)=>{
  const {history}=skipgramState(target,3);
  return [word,...[history[0],history.at(-1)].map(s=>Math.round(s.probs[index]*100)+'％')];
 }),
};
const contrasts={
 caption:'負例に選んだ語の得点',
 columns:['負例','初めの得点','三回更新した後の得点'],
 rows:Object.entries(negativeChoices).map(([target,word],index)=>{
  const {history}=negativeState(target,3);
  return [word,...[history[0],history.at(-1)].map(s=>s.binary[index+1].toFixed(2))];
 }),
};
const vectors={
 caption:'巻物の番号と二つの距離の見方',
 columns:['巻物','月草・解毒の回数','検索 (1, 0)との距離','コサイン類似度'],
 rows:Object.entries(wordDocuments).map(([id,words])=>{
  const vector=frequencyVector(words),{distance,cosine}=vectorSimilarity(vector,[1,0]);
  return [id.toUpperCase(),vector.join('・'),distance,cosine===null?'計算なし':cosine.toFixed(2)];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const valleyScrollMeaningTrials={
 pair:single([
  '月と草を両方含むA、B、Cに得点を付け、三冊の文書頻度を使います',
  '月の直後が草になっているAとBに得点を付けます。文書頻度は二冊です',
  '月と草が二回ずつ並ぶAだけが条件に合います',
 ],1,[
  '二語の順も見ます。Cでは草の次が月なので、月の次が草には当てはまりません。',
  '二語で一組を作ります。四冊のうち二冊に出る組の重みは、底2の対数で1。この組が二回出るAは2、一回のBは1です。',
  'Aには二回、Bにも一回出ます。頻度と、出た巻物の数を分けて数えます。',
 ],pairs),
 scale:single([
  '三語を続けた組なら、月・草・月はAに一回、BやCには出ません',
  '三語の組でも、月と草が一回ずつ書かれているBに出ます',
  '読んだ順を入れ替えて草・月・月にしても、同じ組として数えます',
 ],0,[
  '組の長さを変えると該当する巻物も変わります。三語の組を使うとこの例の文書頻度は1です。',
  '三語を続けて探すので、二語だけのBにはこの組はありません。',
  'nグラムは順序付きの組なので、並び方が違うと別の組です。',
 ],trigrams),
 context:single([
  '周りを無視して、火の出現数だけから毎回同じ座標を決めます',
  '単語の意味を説明する札を人が付け、その説明を座標として保存します',
  '中心の火から周りにあった語を予測し、手本の語の予測を改善するよう値を更新します',
 ],2,[
  '周りの語を変えると、学習で動く予測の方向も変わります。',
  'この学習では、実際に近くにあった語を手本として使います。',
  'Word2VecのSkip-gramでは、中心の語から周囲の語を予測します。この例では手本を替えると、違う予測が高まります。',
 ],embeddings),
 contrast:single([
  '実際の組と、語彙から選んだ負例を比べ、実際の組の得点を上げる方向と負例の得点を下げる方向へ調整します',
  '火の近くに絶対出ないと証明した語だけを負例にできます',
  '全ての語の確率を足して1になるように計算してから、選んだ語の得点も出します',
 ],0,[
  '負例サンプリングは、実際の組と選んだ少数の負例を区別するように更新します。',
  '負例は分布から選びます。現実でその語の組が一度も出ないことを示す札ではありません。',
  'この例の得点は各組の二値判定用で、語彙全体で合計1になる予測ではありません。',
 ],contrasts),
 lookup:single([
  '距離で一番近いのはBです。長さ0の巻物にもコサインを計算できます',
  '四冊は距離では同じです。コサインで比べられる中ではBが最も近く、長さ0では計算できません',
  '列の数が二つであれば、頻度の座標と学習した座標を混ぜても同じ方向に並びます',
 ],1,[
  'この検索では距離は四冊とも1です。長さ0ではコサインを定義できません。',
  '巻物の番号ごとに二つ組の数を控え、探したい巻物について同じように作った組と比べます。近さをどう測るかで順が変わります。',
  '座標の意味をそろえます。次元の数が同じというだけでは比べられません。',
 ],vectors),
};
