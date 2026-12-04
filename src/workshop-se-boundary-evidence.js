import { changingConditions, measurement } from './workshop-measurements.js';

const layers={
 sender:['いつもと違う相手が、係の名前で知らせた','前から知る窓口に連絡し、来た知らせは確認が済むまで広げない'],
 contents:['受け取った内容と、送った控えが合わない','送り手と内容を、別に残った控えで照らし合わせる'],
 delay:['窓口まで案内の札が届かなくなった','どの便が止まったか調べ、別の掲示を用意する'],
};
const reports = measurement('港で気づいたことが、三つの控えで届きました。相手の名前、知らせの内容、便が通れるかで、どの係に何を確かめるか決めよう。',
 [['layer','読み返す観察',Object.fromEntries(Object.entries(layers).map(([key,[label]])=>[key,label]))]],
 ({layer})=>[['次に確かめること',layers[layer][1]]],Object.keys(layers).map(layer=>({layer})));
const supply={
 stock:['保管庫の道具と鍵','仕入れた部品の印と、開けた当番の名前を点検する'],
 entry:['窓口から渡された文字の札','頼まれた文をそのまま読み、帳面を変える指示とは別に扱う'],
 source:['新しい道具を渡した工房','発注した版と、届いた品を指す印が一致するか確かめる'],
};
const guards = measurement('今度は、棚の部品、窓口の札、作った工房から届いた控えを見ます。どれを確かめれば、道具と帳面を今の係へ渡せるか比べましょう。',
 [['guard','点検する場所',Object.fromEntries(Object.entries(supply).map(([key,[label]])=>[key,label]))]],
 ({guard})=>[['照合するもの',supply[guard][1]]],Object.keys(supply).map(guard=>({guard})));

const plaques={
 intended:['工房が届けた、予定の印の部品','approved','blue','plan2',true],
 mismatch:['正しい工房の印はあるが、照合した部品の印が違う','approved','red','plan2',true],
 unknown:['部品の印は同じだが、頼んでいない工房が書いた控え','other','blue','plan2',true],
 untested:['工房と部品の印は合ったが、動きを試した控えがない','approved','blue','plan2',false],
 earlier:['部品の印は同じだが、前の作り方で準備した控え','approved','blue','plan1',true],
};
const receive = measurement('港に部品が五つの袋で届きました。作った工房、袋の印、注文した作り方、実際に試した控えがそろうか一つずつ確かめよう。',
 [['part','受け取った部品の控え',Object.fromEntries(Object.entries(plaques).map(([key,[label]])=>[key,label]))]],
 ({part})=>{
  const [,maker,mark,order,checked]=plaques[part];
  const provenance=maker==='approved'&&mark==='blue'&&order==='plan2';
  return [['どこの仕事か照合できるか',provenance?'注文した作り方と、頼んだ工房・部品の印がそろった':
    maker!=='approved'?'頼んだ工房の控えではない':mark!=='blue'?'手紙にある印と、届いた部品の印が違う':'注文とは違う前の作り方'],
   ['窓口の約束どおり動くか',provenance&&checked?'同じ部品を試した控えを読める':'試した証拠を追加で確かめる']];
 },Object.keys(plaques).map(part=>({part})));
const startup = measurement('新しい部品を入れた台が、朝に動き始めます。前の台から受け継いだ印で次の部品を確かめ、違っていたときは別に残した台を使う手順を試そう。',
 [['check','起こした時の照合',{match:'初めの印、次の部品の印、置いた鍵がそろった',wrong:'次の部品の印が合わない'}],
  ['room','別の作業机を置くところ',{share:'同じ台の仕切りの内側',away:'元の台と別の部屋'}]],
 ({check,room})=>[
  ['起動の結果',check==='match'?'確認した次の台へ進む':'次へ進まず、確認した予備の台に切り替える'],
  ['鍵を預ける場所','確認した係だけが開ける棚'],
  ['他の仕事と一緒に使う範囲',room==='share'?'仕切りの外にある元の台は共通':'元の台を他の仕事と共用しない'],
 ],[{check:'match',room:'share'},{check:'wrong',room:'share'},{check:'wrong',room:'away'}]);

export const seBoundaryEvidence={
 'workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries':changingConditions([reports,guards]),
 'workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain':changingConditions([receive,startup]),
};
