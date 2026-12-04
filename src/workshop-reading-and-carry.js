import {instructionCards,instructionExecute} from './instruction-cards.js';
import {fullAdder,testAdder} from './adder.js';
import {register} from './workshop-parts-of-a-computer.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(s=>s.prompts[0]),start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(s,a,i)=>scenes[i].apply(s,a,0),view:(s,i)=>scenes[i].view(s,0),
    complete:(i,s)=>scenes[i].complete(0,s),pending:(i,s)=>scenes[i].pending(0,s),
  };
}
const program=['load','jump','add','store','halt'];
const ins=step=>instructionExecute(program,3,step);
const actionByCode=new Map(Object.values(instructionCards).map(c=>[c.code,c.label.replace('封印','12番の黒板')]));
const computer=stages([
  condition(measurement('12番の黒板に書いてある3に、2を足します。答えを途中の控えに置く場合と、黒板に書き戻す場合を比べましょう。',
    [['route','答えの行き先',{hold:'途中の控えまでつなぐ',store:'黒板に書き戻す指示までつなぐ'}]],({route})=>{
      const result=ins(route==='hold'?3:4);
      return [['途中の控え',result.acc],['黒板の数',result.value]];
    },[{route:'hold'},{route:'store'}])),
  event({
    prompt:'黒板を読むところから、計算機の指示を1つずつ進めます。計算が済んだときと答えを書き戻したときに、黒板に何と書いてあるか比べましょう。',
    controls:{advance:'次の指示を実行する',reset:'計算機を最初に戻す'},
    start:()=>({steps:0}),
    send(s,a){
      if(a==='reset')return {steps:0,note:'12番の黒板に3を書き戻しました。'};
      if(ins(s.steps).status==='halt')return {...s,note:'計算機は止まっています。'};
      return {steps:s.steps+1,note:'指示を1つ進めました。'};
    },
    read:s=>{
      const state=ins(s.steps);
      return [['実行した指示',state.last?actionByCode.get(state.last.opcode):'まだ動かしていない'],
        ['次の指示',state.status==='halt'?'止まった':state.pc+'番'],['途中の数',state.acc],['黒板の数',state.value]];
    },
    checks:{
      '黒板から3を読んで途中の控えに置く':s=>s.steps===1,
      '途中の数だけ5にする':s=>s.steps===3,
      '黒板に書き戻してから計算機を止める':s=>ins(s.steps).status==='halt'&&ins(s.steps).value===5,
    },
  }),
  event({
    prompt:'控えに数字を取り込む部品です。入口の数を1に替えても、合図を出すまでは控えが変わりません。今度は入口を0に替え、取込みを止めたまま合図してね。',
    controls:{high:'入口を1にする',low:'入口を0にする',tick:'取込む合図を出す',lock:'取込みを止める',open:'取込みを許す'},
    start:()=>({input:0,held:0,permit:true,last:null}),
    send(s,a){
      const input=a==='high'?1:a==='low'?0:s.input;
      const permit=a==='lock'?false:a==='open'?true:s.permit;
      return {input,permit,held:register(s.held,input,a==='tick',permit),last:a,note:'入口と控えの数を点検した。'};
    },
    read:s=>[['今の入力',s.input],['残した数',s.held],['取込みの許可',s.permit?'あり':'なし']],
    checks:{
      '合図が来るまで控えに0が残る':s=>s.input===1&&s.held===0,
      '合図を受けて1を残す':s=>s.last==='tick'&&s.permit&&s.held===1,
      '許可がなければ合図があっても1が残る':s=>s.last==='tick'&&!s.permit&&s.input===0&&s.held===1,
    },
  }),
  condition(measurement('工房には、接点で札の合図を伝える台、記録の札から指示を読む台、一つの部品にまとめた小さな台があります。この仕事を頼み、どの台も同じ数を返すか確かめよう。',
    [['design','使う台',{relay:'接点で合図を伝える台',stored:'記録から指示を読む台',compact:'部品を一つにまとめた台'}]],({design})=>{
      const output=design==='relay'?Array.from({length:2}).reduce(sum=>sum+1,3):
        design==='stored'?ins(5).value:3+2;
      return [['計算の答え',output]];
    },['relay','stored','compact'].map(design=>({design})))),
]);

const correct={p:'XOR',sum:'XOR',ab:'AND',pc:'AND',carry:'OR'};
const startWires={...correct,p:'OR',sum:'OR'};
const rows=testAdder(correct);
const key=({a,b,c})=>''+a+b+c;
const wanted=rows.filter(row=>row.expectedCarry).map(key);
const flags={off:'消す',on:'つける'};
const wires={p:'最初の二つをまとめる',sum:'この桁を決める',ab:'最初の二つで次の桁の候補を作る',
  pc:'途中の灯りと前の桁から候補を作る',carry:'二つの候補から次の桁を決める'};
const gateNames={AND:'両方',OR:'少なくとも片方',XOR:'片方だけ'};
const adder=stages([
  condition(measurement('左・右・前の桁から来た灯りを切り替えます。灯りが一つ、二つ、三つのときに、この桁と次の桁で何が残るか確かめよう。',
    [['a','左の灯り',flags],['b','右の灯り',flags],['c','前の桁の灯り',{on:'つける',off:'消す'}]],({a,b,c})=>{
      const {sum,carry}=fullAdder(correct,...[a,b,c].map(x=>Number(x==='on')));
      return [['この桁',sum],['次の桁',carry]];
    },[{a:'off',b:'off',c:'on'},{a:'off',b:'on',c:'on'},{a:'on',b:'on',c:'on'}])),
  event({
    prompt:'ついている灯りを1、消えている灯りを0と書きます。次の桁へ合図を送りたい行だけを加えよう。行を選ぶたび、八通りのどれに合図を出すか点検できます。',
    controls:Object.fromEntries(rows.map(row=>['add:'+key(row),key(row)+'の行を入れる・外す'])),
    start:()=>({selected:[]}),
    send(s,a){
      const tag=a.slice(4);
      const selected=s.selected.includes(tag)?s.selected.filter(v=>v!==tag):[...s.selected,tag].sort();
      return {selected,note:'次の桁へ合図を送る行を選び直した。'};
    },
    read:s=>[['選んだ行',s.selected.join('、')||'なし'],['足りない行',wanted.filter(x=>!s.selected.includes(x)).join('、')||'なし'],
      ['余分な行',s.selected.filter(x=>!wanted.includes(x)).join('、')||'なし']],
    checks:{
      '011の行が合うことを調べる':s=>s.selected.length===1&&s.selected[0]==='011',
      '合図が出る四つの行をそろえる':s=>s.selected.join()===wanted.join(),
    },
  }),
  condition(measurement('行を一つずつ書く代わりに、灯りの二つ組を使います。「最初の二つがつくか、前の桁がつく」とした場合と、二つ以上がつく条件で、余分に合図する行を比べてね。',
    [['form','次の桁の決まり',{short:'最初の二つがそろうか、前の桁がつく',pairs:'三つのうち二つがそろう'}]],({form})=>{
      const wrong=rows.filter(({a,b,c,expectedCarry})=>{
        const result=form==='short'?((a&b)|c):((a&b)|(a&c)|(b&c));
        return result!==expectedCarry;
      }).map(key);
      return [['合わない行',wrong.join('、')||'なし'],['合った行',rows.length-wrong.length]];
    },[{form:'short'},{form:'pairs'}])),
  event({
    prompt:'足し算の台に部品を取り付けます。今の組で八通りを調べ、合わない行があれば部品を替えよう。この桁と次の桁の両方が合えば修理できます。',
    fields:Object.entries(wires).map(([slot,name])=>[slot,name,gateNames]),
    values:state=>state.parts,
    controls:Object.fromEntries(Object.entries(wires).flatMap(([slot,name])=>Object.entries(gateNames).map(([gate,label])=>[slot+':'+gate,name+'：'+label]))),
    start:()=>({parts:startWires}),
    send(s,a){
      const [slot,gate]=a.split(':');
      return {parts:{...s.parts,[slot]:gate},note:'部品を取り替えた。'};
    },
    read:s=>{
      const results=testAdder(s.parts),wrong=results.filter(row=>!row.correct);
      return [['八通りのうち合った数',results.length-wrong.length],
        ['合わない行',wrong.map(r=>key(r)+'（この桁 '+r.sum+' / '+r.expectedSum+'、次の桁 '+r.carry+' / '+r.expectedCarry+'）').join('、')||'なし']];
    },
    checks:{
      '合わない行を調べる':s=>testAdder(s.parts).some(row=>!row.correct),
      '和と桁上がりが八通りで合う':s=>testAdder(s.parts).every(row=>row.correct),
    },
  }),
]);
export const workshopReadingAndCarry={
  'workshop-parts-of-a-computer':computer,
  'workshop-sum-and-carry-gates':adder,
};
