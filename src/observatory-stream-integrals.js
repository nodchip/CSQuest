export const boatFlow=t=>2*t-2;
export const boatDisplacement=t=>t*t-2*t;

export function boatRiemann(n,side){
 const width=3/n,offset=side==='left'?0:1;
 return Array.from({length:n},(_,index)=>boatFlow((index+offset)*width)*width).reduce((sum,area)=>sum+area,0);
}

export function rainDensityProbability(a,b){
 const lower=Math.max(0,Math.min(1,a)),upper=Math.max(0,Math.min(1,b));
 return Math.max(0,upper**2-lower**2);
}

const displacement=boatDisplacement(3)-boatDisplacement(0);
const distance=boatDisplacement(0)-boatDisplacement(1)+boatDisplacement(3)-boatDisplacement(1);
const ranges=[2,6,12];

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const integralWorkTrials={
 sums:trial([
  '分割を細かくし、負の流れも符号をつけたまま短い幅を掛けて足す。その極限が定積分',
  '２分割の左端の値だけで厳密な積分を求められる',
  '正負のどちらの流れも正の長方形として足す。その和がいつでも変位を表す',
 ],0,index=>({lines:[
  ['各区間で速度に時間を掛けて足します。区間の幅は０に近づき、区間全体の長さは３のままです。','有限の長方形の和は近似です。分割数を変えて値を比べます。','負の速度では逆向きに進みます。変位を求めるなら負の値の寄与を残します。'][index],
  '連続な速度では、短い区間の幅と各区間で選んだ速度の積を足し、最も広い幅を０へ近づけると一定の値になります。細かく分けると、この例では左右の和がどちらも３へ近づきます。',
 ],plot:ranges.map(n=>[n,boatRiemann(n,'left'),boatRiemann(n,'right')])})),
 antiderivatives:trial([
  'どちらも一つの数になる。区間を省くと０から１の積分と同じ',
  '定積分は区間での符号付きの合計。不定積分は微分すると元に戻る関数の集まり',
  '定積分には必ず + C が残る。不定積分で選べる定数は０だけ',
 ],1,index=>({lines:[
  ['定積分では始めと終わりを指定します。不定積分では区間の両端を指定しません。','不定積分は原始関数と任意の積分定数で表し、定積分は区間を指定した値を返します。','区間で端点の差を取ると、同じ定数 C は消えます。原始関数にはどの定数を足しても微分で消えます。'][index],
  '速度 2t − 2 の原始関数は t² − 2t + C。C は初めの位置などで決まります。時刻０から３の定積分は [(3² − 2×3)+C] − [0+C] = '+displacement+' です。',
 ]})),
 signed:trial([
  '変位も道のりも３。速度を一度積分すれば常に両方分かる',
  '変位は５、道のりは３。逆向きも同じ向きとして変位を数える',
  '変位は３、道のりは５。速度が０になる時刻１で区切って、道のりでは逆向きの長さも足す',
 ],2,index=>({lines:[
  ['移動中に向きが変わると、最後の場所のずれと通った長さに差が出ます。','変位の計算では、逆向きに進んだ１を正向きに進んだ４から引きます。','速度が負の区間の積分は−１、正の区間は４。変位は足し、道のりでは絶対値を足します。'][index],
  '最初の区間では位置が１だけ戻り、次の区間で４進みます。変位は '+displacement+'、速度の絶対値を積分した道のりは '+distance+' です。',
 ]})),
 accumulation:trial([
  '時刻 a から t までに積み上げた量 A(t) の増え方は、速度 v(t)。速度が連続なら A′(t)=v(t)',
  'A(t) は定積分なので、上端 t を変えても常に一つの値',
  'A′(t) は速度の微分 v′(t) と等しい。積み上げは変化率を一階増やす',
 ],0,index=>({lines:[
  ['短い時間の間に積み上がる量を時間幅で割ると、その点の速度に近づきます。','積分の上端を変えると、それまでに積み上げた量が変わります。','速度を積み上げて、増え方を調べると元の速度に戻ります。'][index],
  '微積分の基本定理により、連続な v の積み上げ A(t) の導関数は v(t)。例えば v(t)=2t−2 の時刻２では、A(2)=0 でも傾きは２です。原始関数 F があるとき、区間 [a,b] の定積分を F(b) − F(a) で求めるのにも使います。',
 ]})),
 substitution:trial([
  'u = t² としても du = dt。2t をそのまま残す',
  'u = t² とすると du = 2t dt。両端を u で 0 と 1 に直し、cos u を積分して sin 1 を得る',
  'u = 2t として u の両端を 0 と 2 に直すと、すぐ cos u だけが残る',
 ],1,index=>({lines:[
  ['t² の変化率が 2t なので、新しい変数の幅にもこの倍率が入ります。','置換した後は、積分する式と上下端を同じ変数で表します。','u=2t と変えても、余弦の中身は u²/4 になり、残る係数と中身が簡単にはそろいません。'][index],
  '∫ 2t cos(t²) dt は sin(t²) + C。０から１までの定積分は sin 1 − sin 0 = sin 1、ラジアンで約 '+Math.sin(1).toFixed(4)+' です。',
 ]})),
 parts:trial([
  '原始関数をそれぞれ求めて掛け、t² eᵗ / 2 を使う',
  'eᵗ が微分しても変わらないので、t もそのまま残して t eᵗ を使う',
  '積を微分すると t eᵗ と eᵗ が出る。t eᵗ から eᵗ を引いたものを原始関数として端の差を取る',
 ],2,index=>({lines:[
  ['積の原始関数は、二つの原始関数を掛けても一般に得られません。微分して元の式に戻るかを調べます。','t eᵗ を微分すると、t の微分から eᵗ が余分に現れます。','積の微分規則を逆に使います。t eᵗ を微分したときの余分な eᵗ が打ち消されます。'][index],
  'これが部分積分の一例です。t eᵗ の微分は eᵗ + t eᵗ。したがって ∫ t eᵗ dt = (t−1)eᵗ + C。０から１の定積分は 0 − (−1) = 1 です。',
 ]})),
 density:trial([
  '密度 2x を 1/4 から 3/4 まで積分する。原始関数 x² から 1/2 になる',
  '端の密度の差を取り、3/2 − 1/2 = 1 を確率にする',
  '区間の長さが 1/2 なら、どの区間でもどの密度でも確率は 1/2',
 ],0,index=>({lines:[
  ['連続な値の確率は、密度を区間で積み上げます。','密度の値は、その点までにたまった確率を表しません。密度の面積を使います。','今回は同じ長さでも、高い値の区間ほど密度が大きく、確率も変わります。'][index],
  '密度は０から１で 2x、それ以外で０。全体の面積は１。1/4 から 3/4 の確率は (3/4)² − (1/4)² = '+rainDensityProbability(1/4,3/4)+' です。０から 1/2 までの確率は '+rainDensityProbability(0,1/2)+'。平均を求めるときは x を重みとして掛け、∫ 2x² dx を０から１で取り、2/3 になります。',
 ]})),
};

export function drawIntegralSums(report,rows){
 if(!rows)return;
 const contents=rows.map(([n,left,right])=>'<tr><th scope="row">'+n+'</th><td>'+left+'</td><td>'+right+'</td></tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>分割数と符号付きの近似</caption><thead><tr><th scope="col">分割</th><th scope="col">左端</th><th scope="col">右端</th></tr></thead><tbody>'+contents+'</tbody></table>');
}
