const observations=[{hour:'朝',temperature:14},{hour:'正午',temperature:21},{hour:'夕方',temperature:17}];

export function weatherPlot(source){
 if(source!=='measurements')return null;
 return {
  caption:'庭の気温の観測値（℃）。縦軸は 0・10・20・30 ℃。',
  values:observations.map(({hour,temperature})=>({hour,temperature})),
 };
}

const comparisons=[
 {label:'試験Ａ',different:200,falseMatch:2,same:100,missed:2},
 {label:'試験Ｂ',different:200,falseMatch:8,same:100,missed:12},
];

export function exhibitMatchRates(){
 return comparisons.map(({label,different,falseMatch,same,missed})=>({
  label,different,falseMatch,same,missed,matchRate:falseMatch/different*100,missRate:missed/same*100,
 }));
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,...describe(selection[0])};
  },
 };
}

export const exhibitSourceTrials={
 theater:select([
  '撮影し直して映像に順番を付ける。客が札を引いた後の舞台も、いつも同じ順に再生する',
  '芝居の記録を編集し、魔法の光を合成する。創作と表示した生成画像や、入力で変わる遊びは別の展示にする',
  '生成した絵は祭りの記録として並べ、映像の加工と客の操作はすべて生成で行う',
 ],1,index=>({
  lines:[
   ['映像の順番は編集できます。客が札を引いたときに画面を変える遊びには、入力と状態を扱う仕組みも必要です。',
    '記録映像は場面を編集し、撮影していない魔法の光を視覚効果として重ねます。生成した場面には創作と添えます。',
    '生成画像は創作に使えます。考えて作られた風景だけから、祭りの当日に何が起きたかは確かめられません。'][index],
   'ゲームエンジンは入力を受け、遊びの状態を更新し、画面や音を出します。あらかじめ編集した映像は、同じ時点なら同じ画面を見せられます。',
  ],
 })),
 craft:select([
  '画面に注文ボタンと寸法を合わせる設計図を用意し、図から加工の手順を作る。出来上がりを実物に重ねて見せる',
  '設計図の代わりに完成した棚の写真だけを使い、写真の画素で木の長さと切る順を決める',
  '棚を買うボタンを描いておけば、各板の寸法と工房の刃の動かし方も自動で決まる',
 ],0,index=>({
  lines:[
   ['注文ボタンは操作画面、寸法を決めるのはコンピューター支援設計（CAD）。加工の手順を作るのはコンピューター支援製造（CAM）です。',
    '同じ大きさに写った板でも、写真だけでは長さや奥行きは決まりません。寸法がある設計図を確かめます。',
    '注文する操作と、形を設計して加工する操作には、別々の情報が必要です。'][index],
   '実際の棚に寸法や仕上げの色を重ねて確かめる案は拡張現実（AR）の例です。',
  ],
 })),
 weather:select([
  '生成した花の絵を並べ、花の大きさを気温の変化として読む',
  '朝・正午・夕方で縦軸の単位を変え、それぞれを大きく描く',
  '観測した気温を、共通の ℃ の目盛りで比べる。観測時刻と値を文字でも添える',
 ],2,index=>({
  lines:[
   ['生成した絵は紹介に使えます。気温について答えるには、温度計の観測値を使います。',
    '三つの値を比べるには同じ単位と目盛りを用います。目盛りを別々にすると位置の差から温度差を読めません。',
    '朝 14 ℃、正午 21 ℃、夕方 17 ℃。正午は朝より 7 ℃ 高く、夕方には正午から 4 ℃ 下がりました。'][index],
   '観測用のカメラ画像から葉の位置を拾うのはコンピュータービジョンの例です。分類の規則を標本の画像から学ばせる場合は、機械学習も使っています。',
  ],plot:weatherPlot(index===2?'measurements':'illustration'),
 })),
 reality:select([
  '頭の動きに合わせて表示が変われば、庭の実景でも作った風景でも同じ種類',
  '作った庭だけを表示する見学、実景への解説の重ね表示、実物の台に置いた仮想模型と手で関わる展示を区別する',
  '実物に触れられる展示だけが仮想現実で、作った風景だけを見せる展示が拡張現実',
 ],1,()=>({
  lines:[
   'VR（仮想現実）では、たとえば庭を再現した仮想の空間に入ります。AR では実景に道しるべなどを重ねます。',
   '実物の台に仮想の鉢を位置合わせし、手で鉢を動かして台との関係を確かめる展示は、MR（複合現実）の一例です。これらの呼び方には重なる使い方もあります。',
  ],
 })),
 audio:select([
  '展示の順番を絵の中だけに書き、目を向けていない旅人に知らせる方法は用意しない',
  '開始を知らせる音だけを使い、聞こえない人が読める表示は置かない',
  '合図の短い音、見学に使える地図、音の合図と同じ内容の文字表示を用意する',
 ],2,index=>({
  lines:[
   ['動線を地図で見比べることはできます。視線を向けていなくても届く短い合図を添える方法もあります。',
    '短い音は開始を知らせられます。「見学を始めます」の表示があれば、聞こえないときも同じ知らせが届きます。',
    '「見学を始めます」と短い音を合わせます。地図では場所を見比べ、話す案内は手が離せないときにも使えます。'][index],
   '絵と音のどちらを使うかは、伝えたいことと周りの状況で決めます。混み合う場所では文字でも知らせます。',
  ],
 })),
 rights:select([
  '作者が書いた条件を確認し、許可がある絵に作品名・作者・出典・利用条件を付ける',
  '絵の署名を消せば、屋内だけで許された絵も屋外で使える',
  '画像の作者名だけを添えれば、利用を認めていない絵も飾れる',
 ],0,index=>({
  lines:[
   ['「春の庭」、ミナ作、庭の公開画帳、展示可・作者と出典を記載。この条件で展示する絵を選べました。',
    '署名を消しても、作者が認めた利用の範囲は変わりません。',
    '作者名を示すことと、作品を使う許可があることは別に確かめます。'][index],
   '素材ごとに出典と利用条件を記録します。加工があるときは、必要な許可や変更の表示も確認します。',
  ],
 })),
 origin:select([
  '声と顔が似ているので、そのまま門が閉鎖したという知らせを出す',
  '庭の係に正式な経路で照会し、署名があれば誰が何を記録したかも調べる',
  '署名の確認が通れば、映像で述べられた内容もすべて確かだと判断する',
 ],1,index=>({
  lines:[
   ['顔や声を置き換えた偽の映像でも、本人に似て見えることがあります。',
    '庭の係は「通常どおり通れます」と回答しました。確認した連絡を掲示し、出典が不明な映像は知らせとして広めません。',
    '署名を検証できても、署名した人の主張が事実であるかは、別の記録や当事者との確認で判断します。'][index],
   '来歴の記録は、誰が素材や変更を記録したかを確かめる材料です。来歴が欠けていることだけで、画像や音声が偽だとは決まりません。',
  ],
 })),
 privacy:select([
  '顔の合否だけで入場を決め、誤ったときも結果を使い続ける',
  '記録を長く保つほど誤判定も少なくなると考え、全員の顔写真と照合結果を保存する',
  '顔を集めず、予約札で確認する。札がないときは係に相談できるようにする',
 ],2,()=>({
  lines:[
   ...exhibitMatchRates().map(({label,different,falseMatch,same,missed,matchRate,missRate})=>
    label+'では、別人 '+different+' 組のうち '+falseMatch+' 組（'+matchRate+'%）を同じ人と判定し、同じ人 '+same+' 組のうち '+missed+' 組（'+missRate+'%）を一致しないと判定しました。'),
   '数字は架空の試験です。撮影条件や使う方式で誤り方は変わります。平均だけでは、条件によって異なる入場への影響を見落とします。',
   'この展示の目的は予約を照合することです。必要な情報を予約札に絞れば、顔画像の漏えいや再利用の可能性を増やさずに済みます。',
  ],
 })),
};

export function drawExhibitWeather(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const canvas=document.createElement('canvas');
 canvas.className='garden-projection-example';
 canvas.width=300;
 canvas.height=150;
 canvas.setAttribute('aria-hidden','true');
 const values=document.createElement('ul');
 for(const {hour,temperature} of plot.values){
  const item=document.createElement('li');
  item.textContent=hour+' '+temperature+' ℃';
  values.append(item);
 }
 figure.append(caption,canvas,values);
 report.append(figure);
 const context=canvas.getContext('2d');
 if(!context)return;
 context.fillStyle='#fff9eb';
 context.fillRect(0,0,canvas.width,canvas.height);
 for(const tick of [0,10,20,30]){
  const y=130-tick*3.7;
  context.fillStyle='#5e594f';
  context.fillRect(28,y,257,1);
  context.fillText(tick,5,y+4);
 }
 context.fillStyle='#286752';
 context.textAlign='center';
 context.font='12px sans-serif';
 for(const [index,{hour,temperature}] of plot.values.entries()){
  const x=50+index*83;
  const height=temperature*3.7;
  context.fillRect(x,130-height,48,height);
  context.fillText(hour,x+24,146);
 }
}
