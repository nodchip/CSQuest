function gcd(a,b){
 while(b!==0)[a,b]=[b,a%b];
 return a;
}

export function firstReducedRatios(count){
 const pairs=[];
 for(let weight=1;pairs.length<count;weight++){
  for(let p=1-weight;p<weight&&pairs.length<count;p++){
   const q=weight-Math.abs(p);
   if(gcd(Math.abs(p),q)===1)pairs.push([p,q]);
  }
 }
 return pairs;
}

export function plantDiagonal(rows){
 return rows.map((row,index)=>[index+1,Number(row[index]),1-Number(row[index])]);
}

const firstRatios=firstReducedRatios(7);
const diagonal=plantDiagonal(['0100','1110','1011','0110']);
const proofOrder=[1,3,0];
const proofCards=[
 'n 行目とは n 番目で異なるので、作った並びはどの行にもない。全てが載るという仮定と矛盾する',
 '全ての無限の並びを、正の整数で番号を付けた一覧に載せられると仮定する',
 '最初の４行が全て違うから、残りも含めて一覧には全ての並びがあると結論する',
 '任意の n について、n 行目の n 番目を反転して新しい並びの n 番目とする',
];

const proof={choices:proofCards,answer:proofOrder,run(selected){
 const ok=selected.length===proofOrder.length&&proofOrder.every((card,index)=>selected[index]===card);
 const lines=ok?proofOrder.map(index=>proofCards[index]):['一覧の全体について仮定してから、各行とどこか一か所で異なる一つの並びを作ります。先頭の数行を確認するだけでは、無限の一覧全体について言えません。'];
 return {ok,lines};
}};

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const infinitePlantTrials={
 sizes:trial([
  '番号札が１から６で止まる庭は有限。正の整数全体と正の偶数全体は、n と 2n を互いに一つずつ対応づけられるので可算無限',
  '偶数は正の整数の一部だから、どんな場合も正の整数より元の数が少ない',
  '偶数は間に奇数が挟まるので、順番を付けて数えることができない',
 ],0,index=>({lines:[
  ['有限なら最後の札があります。二つの無限集合は、番号で全てを一度ずつ指定できるか比べます。','正の偶数 2n に、元の番号 n が一つずつ戻ります。元の集合と等しくない部分集合でも、一対一で覆える場合があります。','２、４、６、…と続け、n 番目を 2n と決めると全ての正の偶数が現れます。'][index],
  '全ての元を正の整数と重複なく一対一に結べるとき、可算無限と呼びます。n→2n と、偶数を２で割る逆向きの規則があり、両方の集まりの全ての札を使います。',
 ]})),
 ratios:trial([
  '分数はどの二つの整数の間にもたくさんあるので、順に番号を付けられない',
  '分子 p は整数、分母 q は正の整数にし、約分できる組を除く。|p|+q が小さい組から、同じ値なら分子順に並べる',
  '分母１の全ての分数を並べきってから、分母２の一覧をその後ろに置く',
 ],1,index=>({lines:[
  ['数直線の大小順に並べなくても、全てを何らかの順序で一度ずつ挙げられるか考えます。','それぞれの合計で、候補の組は有限個です。一つの分数がどこかの有限な段に入ります。','分母１の一覧だけでも無限に続きます。その後ろに置いた分母２には、有限の番号では届きません。'][index],
  '分母を正にして約分すれば、例えば 2/2 と 1/1 は 1/1 だけを使います。どの有理数にも既約な形が一つあり、そこには有限の番号が付くので、有理数全体も可算無限です。',
 ],plot:{caption:'有理数を挙げる順番の例',columns:['番号','分数'],rows:firstRatios.map(([p,q],index)=>[index+1,p+'/'+q])}})),
 strings:trial([
  'どんな長さの札も同じ二色を使うので、有限の札の種類も無限の並びの種類も有限',
  '長さ１の札、長さ２の札と並べれば、終わりがない並びもどこかの長さに入る',
  '有限長の並び全体は、長さ順に挙げられる。終わりのない並びは、一つの有限な長さの中に入らない',
 ],2,index=>({lines:[
  ['二色でも、長くすると新しい並びができます。長さごとに分けて考えます。','長さ n の段に入るのは、ちょうど n 色で終わる札です。無限に続く並びはどの段にも入りません。','有限の長さ n ごとに 2ⁿ 通りしかなく、各段を全部挙げてから次に進めます。'][index],
  '有限長の並び全体では、空の札も長さ０で入ります。長さには上限がないので無限ですが、長さ順にし、それぞれを辞書順に並べると可算無限です。',
 ]})),
 diagonal:trial([
  '各行で最初の色を反対にし、その色を新しい並びの全ての位置に置く',
  '１行目の１番目、２行目の２番目というように読み、その色を一つずつ反対にする。先頭４つは 1001',
  '１行目の 0100 を写す。すでにある並びを使えば一覧から外せる',
 ],1,index=>({lines:[
  ['一番目が反対になるだけでは、全ての行との違いが保証されません。行ごとに位置を一つずらします。','１行目と１番目、２行目と２番目で必ず違うように新しい並びを作ります。','同じ行を写すだけでは、その行との違いが作れません。'][index],
  '対角線にある値は '+diagonal.map(([,value])=>value).join('')+'。反転した新しい並びの先頭は '+diagonal.map(([, ,value])=>value).join('')+'。一つの並びで、指定した各行と少なくとも一か所で異なります。',
 ],plot:{caption:'各行で対角線の色を反転する',columns:['行','その位置','反転後'],rows:diagonal}})),
 proof,
 real:trial([
  '０と２だけの三進小数に無限の二色の並びを移す。最初に異なる桁の差は後の桁で埋まらず、実数にも非可算な部分がある',
  '先頭４桁までを表示する道具があれば、実数を全部順に出せたことになる',
  '無限の並びも実数も同じ長さの名札を付ければ、有限個になる',
 ],0,index=>({lines:[
  ['最初に異なるのが k 桁目なら、そこで 2/3ᵏ の差があります。それより後の桁で埋められる差の合計は 1/3ᵏ 以下なので、別の実数になります。','有限の桁を表示した記録は有限長の札と同じように番号を付けられます。全ての実数を指定したことにはなりません。','二色でも無限の長さを許すと、どの一覧にも入らない並びを作れます。'][index],
  '有限の６枚、番号で全体を挙げられる有理数、番号で全体を挙げられない無限の並びと実数は、それぞれ違う大きさの例です。',
 ]})),
};

export function drawInfinitePlantRows(report,data){
 if(!data)return;
 const header=data.columns.map(label=>'<th scope="col">'+label+'</th>').join('');
 const rows=data.rows.map(([label,...values])=>'<tr><th scope="row">'+label+'</th>'+values.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+data.caption+'</caption><thead><tr>'+header+'</tr></thead><tbody>'+rows+'</tbody></table>');
}
