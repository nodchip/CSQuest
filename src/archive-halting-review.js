import {reductionTrace} from './emptiness-reduction.js';
import {haltingCases} from './halting-paradox.js';
import {simulateScroll} from './universal-scroll.js';

const encodeNumber=value=>'1'.repeat(value)+'0';
export function encodeMachineRows(rows){
 if(rows.some(row=>row.length!==5||row.some(value=>!Number.isSafeInteger(value)||value<0))){
  throw new RangeError('規則の各欄には０以上の整数が必要です。');
 }
 return BigInt('0b1'+rows.flat().map(encodeNumber).join(''));
}

export function decodeMachineRows(code){
 if(typeof code!=='bigint'||code<1n)return null;
 const bits=code.toString(2).slice(1);
 if(bits&&!bits.endsWith('0'))return null;
 const values=bits.match(/1*0/g)?.map(item=>item.length-1)??[];
 if(values.length%5!==0)return null;
 const rows=[];
 for(let at=0;at<values.length;at+=5)rows.push(values.slice(at,at+5));
 return rows;
}

export const haltCodeCards=[
 '現在の状態、読む印、書く印、移動、次の状態の順に番号を並べる',
 '各欄を「その数だけ 1 を置き、0 で区切る」と書く',
 '先頭に１を足し、右から１、２、４と重みを倍にして、一つの数にする',
 '区切りなしで十進数の数字を並べれば、どの欄の値か必ず復元できる',
];
export const haltBuildCards=[
 '受け取った数を、調べる手順の番号と、その手順への入力の両方に使う',
 '鏡が「止まる」と答えたら、繰り返して止まらないようにする',
 '鏡が「止まらない」と答えたら、そこで止まる',
 '鏡が「止まる」と答えたら、予言のまま止まる',
];
export const haltDiagonalCards=[
 '逆に動く手順 D に、D 自身の番号を渡す',
 '鏡がどちらの答えを返しても、D の実際の動きはその答えと反対になる',
 'この矛盾は D だけの例なので、すべての手順を判定する鏡は作れる',
 '両方の答えで矛盾するので、鏡がいつも正しく答えるという仮定を見直す',
];
export const haltEvidenceCards=[
 '決めた手数で止まらなければ、その手順は止まらないと確定できる',
 '試した入力で停止を観察できれば、その組が止まるといえる',
 '決定性の機械で完全に同じ構成に戻り、その間に停止していなければ、同じ動きが続く',
 '打ち切りでは「未確認」と伝え、停止や繰り返しを示せる個別の根拠と区別する',
];
export const haltBriefCards=[
 '手順と入力のどの組にも、止まるかどうかを正しく答える道具は作れません',
 '判定する道具を仮定すると、自分の番号を入力にして予言と逆に動く手順だけは、どちらの答えでも矛盾します',
 '現場では検査できる範囲と打ち切り時間を決め、停止を確認した例や、まだ分からない例を区別して報告します',
 '手順の長さが短ければ、同じ道具ですべての入力を必ず確認できます',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const opposite=verdict=>haltingCases[verdict].expected;
const label=value=>value==='halt'?'止まる':'止まらない';

export function runHaltCode(choice){
 const stop=[[0,0,0,0,1]],loop=[[0,0,0,0,0]];
 const lines=[stop,loop].map(rows=>{
  const code=encodeMachineRows(rows);
  return '欄 '+rows[0].join('・')+' は '+code.toString(2)+'。番号 '+code+' から '+decodeMachineRows(code)[0].join('・')+' に戻せます。';
 });
 lines.push('区切りを消すと、１・11 と 11・１がどちらも 111 になり、元の欄を復元できません。');
 return {ok:exact(choice,[0,1,2]),lines};
}

export function runHaltBuild(choice){
 const lines=[
  '番号 n を受け取ったら、鏡に「番号 n の手順に番号 n を入力すると止まるか」と尋ねます。',
  ...Object.keys(haltingCases).map(verdict=>'鏡の答えが「'+label(verdict==='halts'?'halt':'loop')+'」のとき、逆に動く手順は「'+label(opposite(verdict))+'」。'),
 ];
 return {ok:exact(choice,[0,1,2]),lines};
}

export function runHaltDiagonal(choice){
 return {ok:exact(choice,[0,1,3]),lines:[
  'D 自身の番号を d とすると、鏡が調べるのは同じ組 (d, d) です。',
  '鏡が「止まる」と答えると D は止まらず、答えは外れます。',
  '鏡が「止まらない」と答えると D は止まり、やはり答えは外れます。',
  '鏡はいつも答えを返すと仮定したので、どちらの答えにも矛盾が残ります。',
 ]};
}

export function runHaltEvidence(choice){
 const early=reductionTrace('full','late','0',2);
 const late=reductionTrace('full','late','0',5);
 const loop=simulateScroll('loop','01',1);
 return {ok:exact(choice,[1,2,3]),lines:[
  '同じ手順と入力で、２手目は'+(early.status==='running'?'まだ実行中':'停止')+
   '。５手目には'+(late.status==='accept'?'停止':'実行中')+'。２手だけの試行では最後の結果は分かりません。',
  '別の例では、一手後の構成が最初と完全に'+(loop.status==='cycle'?'一致しました。決定性の手順なので同じ動きが続きます。':'一致するか比べます。'),
 ]};
}

export function runHaltBrief(choice){
 const ok=choice.length===3&&choice.every((value,index)=>value===index);
 return {ok,lines:choice.length?choice.map(index=>haltBriefCards[index]):['文庫長に説明する三つの札を順に選びましょう。']};
}
