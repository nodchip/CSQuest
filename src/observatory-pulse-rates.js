export function pulseSecant(t,h){
 if(h===0)return null;
 return 2*t+h;
}

export function pulsePositionAndRates(t){
 return {position:3*Math.sin(2*t)+Math.log1p(t),velocity:6*Math.cos(2*t)+1/(1+t),acceleration:-12*Math.sin(2*t)-1/(1+t)**2};
}

const proofOrder=[2,0,3];
const proofCards=[
 'h が0でない間に、分子と分母の h を約分して 2t + h を得る',
 '先に h = 0 を代入して、分子と分母の0を約分する',
 '位置の差 (t + h)² − t² を展開し、分子を h(2t + h) と書く',
 'h を0に近づけ、どの時刻 t でも p′(t) = 2t と求める',
];

const derive={choices:proofCards,answer:proofOrder,run(selected){
 const ok=proofOrder.length===selected.length&&proofOrder.every((card,index)=>selected[index]===card);
 const lines=ok?proofOrder.map(index=>proofCards[index]):[
  '分母が0になる値を最初に入れると、差商を求められません。まず分子を整理し、約分してから極限を取ります。',
 ];
 return {ok,lines};
}};

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:describe(selected[0])};
 }};
}

export const pulseRateTrials={
 derive,
 graph:trial([
  'p′(t) は p(t) と同じ式なので、時刻1では1、時刻3では9になる',
  '導関数はいつも4。前の測定で時刻2の値が4だったから',
  'p′(t)=2t は時刻から傾きを求める新しい関数。時刻1の傾きは2、時刻3は6',
 ],2,index=>[
  ['位置と、位置がその瞬間にどのくらい変わるかを区別します。','4は時刻2の傾きです。別の時刻に移ると傾きも変わります。','時刻1と3を 2t に入れて、位置のグラフに触れる直線の傾きを調べます。'][index],
  '時刻3の差商は幅 h = -0.1 なら '+pulseSecant(3,-0.1)+'、h = 0.1 なら '+pulseSecant(3,0.1)+' です。この点で左右から6に近づきます。導関数の定義域には、差商の極限が存在する点が入ります。',
 ]),
 corner:trial([
  '折り返しの点では前の傾きが−1、後の傾きが1。左右が異なり、導関数は定まらない',
  '位置が0なので、折り返しの瞬間の導関数も0',
  '左右の傾きを平均すれば0になり、これが極限での導関数',
 ],0,index=>[
  ['片側ずつの極限が同じ値になることが必要です。','位置が連続につながっていても、そこに角があると傾きが一つに定まらないことがあります。','平均値を取る手順では、左右から同じ値が得られることを示せません。'][index],
  'p(t)=|t−2| の t=2 では、幅 h の差商は |h| / h です。h<0 なら−1、h>0 なら1なので、両側からの極限は存在しません。',
 ]),
 product:trial([
  '(2t)(eᵗ) + cos t。積では二つの導関数を掛ける',
  '2t eᵗ + t² eᵗ + cos t。積の二つの変化を足してから、別の項の変化も足す',
  't² eᵗ − sin t。指数関数も正弦も、微分すると同じ形か符号だけが変わる',
 ],1,index=>[
  ['積では一方を微分するごとに、もう一方の元の値を掛けます。','変化する t² と eᵗ の一方ずつを微分し、二つを足します。','eᵗ の微分は eᵗ、sin t の微分は cos t です。'][index],
  '(u v)′ = u′ v + u v′、(u + v)′ = u′ + v′。t² eᵗ + sin t の時刻1での変化率は 3e + cos 1、約 '+(3*Math.E+Math.cos(1)).toFixed(3)+' です。角度はラジアンで扱います。',
 ]),
 quotient:trial([
  '(u′v + uv′) / v。積と同じように足す',
  'u′ / v′。分子と分母をそれぞれ微分した値だけを割る',
  '(u′v − uv′) / v²。分母が0の点を外して求める',
 ],2,index=>[
  ['分母が増える効果は、差の項として入ります。','商全体を微分する場合は、分子だけと分母だけを微分した値の比に置き換えられません。','分母の変化による効果を引き、分母を二乗します。'][index],
  'u=(t²+1)、v=(t+1) のとき、商の導関数は (t² + 2t − 1) / (t+1)²。例えば t=1 では 1/2 です。t=−1 では元の式が定義されません。',
 ]),
 motion:trial([
  '速度は 6 cos(2t) + 1/(1+t)。加速度は −12 sin(2t) − 1/(1+t)²',
  '速度は 3 cos(2t) + 1/(1+t)。内側の 2t を微分した2は不要',
  '速度は 6 cos(2t) + 1/t。対数の中身の 1+t を t に置き換える',
 ],0,index=>[
  ['外側の導関数を内側で評価し、内側の導関数を掛けます。さらにもう一度微分すると加速度です。','sin(2t) の変化は、内側が2倍速く進む分だけ倍率2が付きます。','自然対数の導関数 1/u を、u=1+t に適用し、内側の導関数1を掛けます。'][index],
  '位置 p(t)=3 sin(2t) + ln(1+t) では、時刻0の位置は '+pulsePositionAndRates(0).position+'、速度は '+pulsePositionAndRates(0).velocity+'、加速度は '+pulsePositionAndRates(0).acceleration+'。速度と加速度の符号は異なり、進む速さは速度の絶対値です。',
 ]),
};
