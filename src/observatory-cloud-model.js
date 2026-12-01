export function weatherWeights(rainFifths,rainCloudQuarters=3,dryCloudQuarters=1){
 const dryFifths=5-rainFifths;
 const cells=[
  [rainFifths*rainCloudQuarters,rainFifths*(4-rainCloudQuarters)],
  [dryFifths*dryCloudQuarters,dryFifths*(4-dryCloudQuarters)],
 ];
 return {cells,signal:cells[0][0]+cells[1][0],total:20};
}

const ordinary=weatherWeights(1);
const wet=weatherWeights(3);
const absent=weatherWeights(1,0,0);
const outcomes=['雨・雲の印あり','雨・雲の印なし','雨なし・雲の印あり','雨なし・雲の印なし'];

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const weatherTrials={
 sample:trial([
  '結果は雨か、雨なしかの２通り。雲の印はどちらだったか記録しない',
  '雨の有無と雲の印の有無の、すべての組を結果とする。「雲の印あり」は、そのうち二つの結果を含む',
  '結果は雨、雨なし、雲の印あり、雲の印なしの４通り。どれか一つだけが起きる',
 ],1,index=>({
  lines:[
   ['雨だけの記録では、同じ雨の日に雲の印が出たか区別できません。','選んだ四つの結果は '+outcomes.join('、')+'。すべてを含めると確率の合計は１です。','雨と雲の印は同じ日に記録できます。ばらばらに並べると、同じ日に起こった組を記録できません。'][index],
   '起こりうる結果をすべて集めたものが標本空間です。「雲の印あり」は、雨の有無にかかわらず印が出た二つの結果の集合（事象）です。',
  ],
 })),
 masses:trial([
  '雲の印が出る確率は 7/20。雨と印がともにある 3/20 と、雨なしで印がある 4/20 を足す',
  '雲の印が出る確率は 3/4。雨の日の割合をそのまま使う',
  '雲の印が出る確率は 1/2。雨の日と雨でない日の印の確率を、同じ重みで平均する',
 ],0,index=>({
  lines:[
   '選んだ案では印が出る確率は '+['7/20','3/4','1/2'][index]+' です。',
   '雨で印が出る確率は (1/5)×(3/4)=3/20。雨なしで印が出る確率は (4/5)×(1/4)=4/20。どちらの道筋でも印が出るので足して 7/20 になります。',
   '四つの結果は、二つの段階の確率を掛けて重みを求めます。雨と雨なしを同じ重みと見なすと、観測前の割合を使えません。',
  ],
  plot:{...ordinary,caption:'雨の事前確率が 1/5 の模型',signalLabel:'雲の印'},
 })),
 update:trial([
  '雨になる割合は 3/4。雨の日に印が出る割合をそのまま使う',
  '雨になる割合は 3/20。雨と雲の印がそろう確率をそのまま使う',
  '雨になる割合は 3/7。雨と印の両方の確率 3/20 を、印の全確率 7/20 で割る',
 ],2,index=>({
  lines:[
   '選んだ割合は '+['3/4','3/20','3/7'][index]+'。印を観測したあとに使う分母は、印が出る全体の 7/20 です。',
   '印を見たあとの雨の見込みは、雨のとき印が出る割合に、雨が降る割合を掛け、印が出る全体の割合で割ります。この見本は (3/4)×(1/5)÷(7/20)=3/7 です。',
  ],
  plot:{...ordinary,caption:'雲の印が出た列から雨の割合を求める',signalLabel:'雲の印'},
 })),
 newPrior:trial([
  '印の出方は同じなので 3/7 のまま',
  '雨と印が 9/20、雨なしと印が 2/20 になるので 9/11',
  '雨の事前確率が 3/5 なので、印を見たあとも必ず 3/5',
 ],1,index=>({
  lines:[
   '選んだ割合は '+['3/7','9/11','3/5'][index]+' です。',
   '雨が 3/5 なら、印が出る二つの道筋は (3/5)×(3/4)=9/20 と (2/5)×(1/4)=2/20。観測後の雨の確率は (9/20)÷(11/20)=9/11 です。',
   '印は雨を調べる手がかりです。印のでき方が同じでも、観測前の雨の割合を変えると、印を見たあとの割合も変わります。',
  ],
  plot:{...wet,caption:'雨の事前確率が 3/5 の模型',signalLabel:'雲の印'},
 })),
 indicator:trial([
  '雲の印が出た結果に１、出なかった結果に０を割り当てる',
  '雲の印と雨がそろった結果だけに１を割り当てる。それ以外には０を割り当てる',
  '雲の印が出る前の確率 7/20 をすべての結果に割り当てる',
 ],0,index=>({
  lines:[
   '四つの結果を先ほどの順に並べ、選んだ決まりで値を付けると '+['1、0、1、0','1、0、0、0','7/20、7/20、7/20、7/20'][index]+' です。',
   '確率変数は、一つ一つの結果に数を割り当てる関数です。指示変数は特定の事象に含まれる結果を１、残りを０とします。',
   '雲の印の指示変数の値が１になる確率は '+ordinary.signal+'/'+ordinary.total+' です。',
  ],
 })),
 impossible:trial([
  '金の印を見たら雨の確率は０。雨で金の印が出る確率が０だから',
  '金の印を見たら雨の確率は 1/5。印が模型になくても、観測前の値をそのまま使える',
  'この模型は金の印を出さない。確率０の事象を条件にした比 0/0 は定義できない',
 ],2,index=>({
  lines:[
   ['分子は０ですが、分母も０です。０と決めることはできません。','事前の 1/5 は印を見る前の値です。金の印を見た場合には模型を見直す必要があります。','金の印が出る確率が零なので、この模型の条件付き確率は定まりません。'][index],
   '金の印は、雨の日にも雨でない日にも出ないと仮定しています。P(金の印)=0 なので、P(雨と金の印)÷P(金の印) は 0÷0 です。',
  ],
  plot:{...absent,caption:'金の印が出ない模型',signalLabel:'金の印'},
 })),
};

export function drawWeatherWeights(report,plot){
 if(!plot)return;
 const {caption,cells,total,signalLabel}=plot;
 const rows=cells.map((row,i)=>'<tr><th scope="row">'+['雨','雨なし'][i]+'</th>'+row.map(value=>'<td>'+value+'/'+total+'</td>').join('')+'</tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+caption+'</caption><thead><tr><th scope="col">空模様</th><th scope="col">'+signalLabel+'あり</th><th scope="col">'+signalLabel+'なし</th></tr></thead><tbody>'+rows+'</tbody></table>');
}
