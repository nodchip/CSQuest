import {benchmarkResult,batchMeasurement} from './benchmark-elision.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const tick=n=>n+'拍';
const indexField=['index','札の使い方',{off:'控えを端からめくる',on:'先に見出し札を作る'}];
const slabs=['size','帳面の大きさ',{short:'四件の帳面',long:'十二件の帳面'}];

function reconcile(size,index) {
  const received=Array.from({length:size},(_,i)=>[i+1,i%3+1]).reverse();
  const orders=Array.from({length:size},(_,i)=>i+1);
  const headings=index==='on'?new Map(received):null;
  let matches=0,total=0,reads=0;
  for(const order of orders){
    if(headings){
      reads++;
      if(!headings.has(order))continue;
      matches++;
      total+=headings.get(order);
    }else{
      for(const [number,boxes] of received){
        reads++;
        if(number!==order)continue;
        matches++;
        total+=boxes;
      }
    }
  }
  return {matches,total,reads,headings:headings?.size??0};
}

function viewLedger(result){
  return [['照合した注文',result.matches+'件'],['そろった荷',result.total+'箱'],
    ['札を立てた枚数',result.headings+'枚'],['調べた控え',result.reads+'枚']];
}

const comparisons=changingConditions([
  measurement('四件の注文と受け渡しの控えを照合します。控えを片端からめくるときと、番号で引ける札を用意したときで、照合した注文と荷の数が変わるか見よう。',
    [indexField],({index})=>viewLedger(reconcile(4,index)),[{index:'off'},{index:'on'}]),
  measurement('見出し札の準備と控えを調べる手数は別々に数えます。四件の日と十二件の日で、札を作る場合と作らない場合を試そう。',
    [slabs,indexField],({size,index})=>viewLedger(reconcile(size==='short'?4:12,index)),
    ['short','long'].flatMap(size=>['off','on'].map(index=>({size,index})))),
  measurement('四件のうち二件の控えが見つかりません。照合する前に「いまある番号の範囲」を確認し、範囲の外は探さない場合と、四件とも調べる場合を比べよう。',
    [['guard','探す前の点検',{all:'すべての番号で控えを引く',skip:'番号の範囲から外れるものは探さない'}]],
    ({guard})=>{
      const received=new Map([[1,1],[2,2],[3,3],[4,1]]);
      const orders=[1,2,5,6];
      const lookups=orders.filter(number=>guard==='all'||(1<=number&&number<=received.size));
      const matches=lookups.filter(number=>received.has(number));
      return [['照合した注文',matches.length+'件'],['見つからなかった注文',orders.length-matches.length+'件'],
        ['調べた控え',lookups.length+'枚']];
    },[{guard:'all'},{guard:'skip'}]),
]);

const preparation=playEvents([{
  prompt:'最初に帳面がないまま照合を試します。次は帳面を二冊用意し、見出し札を立て、同じ注文を照合して結果を記そう。',
  controls:{prepare:'二冊の帳面を用意する',switch:'見出し札を立てる',read:'二冊を照合する'},
  start:()=>({ready:false,index:'off',early:false,result:null}),
  send(state,action){
    if(action==='prepare')return {...state,ready:true,result:null,note:'同じ四件が書かれた二冊をそろえた。'};
    if(!state.ready)return {...state,early:state.early||action==='read',note:'まだ照合する帳面がそろっていない'};
    if(action==='switch')return {...state,index:'on',result:null,note:'見出し札を立てた。'};
    const result=reconcile(4,state.index);
    return {...state,result,note:'四件の照合を試した。'};
  },
  read:state=>[['係からの知らせ',state.note??'まだ始めていない'],...(state.result?viewLedger(state.result):[])],
  checks:{'帳面の準備前に照合を試す':state=>state.early,'札を立ててから二冊を照合する':state=>state.result?.headings===4},
}]);
const setupAt=stage=>stage===1?preparation:comparisons;
const stageAt=stage=>[0,0,1,2][stage];
const ledger={
  prompts:[comparisons.prompts[0],preparation.prompts[0],...comparisons.prompts.slice(1)],
  start:stage=>setupAt(stage).start(stageAt(stage)),
  controls:stage=>setupAt(stage).controls(stageAt(stage)),
  apply:(state,action,stage)=>setupAt(stage).apply(state,action,stageAt(stage)),
  view:(state,stage)=>setupAt(stage).view(state,stageAt(stage)),
  complete:(stage,state)=>setupAt(stage).complete(stageAt(stage),state),
  pending:(stage,state)=>setupAt(stage).pending(stageAt(stage),state),
};

const clocks=changingConditions([
  measurement('出した数を捨てるときと、帳面に残すときを比べます。いつも計算する道具と、いらない仕事を省く道具で、仕事を進めた拍を確かめよう。',
    [['machine','道具',{plain:'頼んだ計算は行う',optimized:'使わない計算は省く'}],['use','作った数',{discard:'捨てる',consume:'帳面に残す'}]],
    ({machine,use})=>{
      const result=benchmarkResult(machine,use);
      const records=use==='consume'&&result.executes?Array.from({length:result.work}).reduce(value=>value*2,1):'なし';
      return [['進めた計算',tick(result.work)],['時計の時間',tick(result.total)],['帳面に残る数',records]];
    },[{machine:'plain',use:'discard'},{machine:'optimized',use:'discard'},{machine:'optimized',use:'consume'}]),
  measurement('時計を回して記録するのに、まとめて二拍かかります。一回だけ測る場合と、十回続けて一つの記録を取る場合で、一回あたりの表示を見よう。',
    [['count','まとめて測る回数',{'1':'一回','10':'十回'}]],
    ({count})=>{
      const result=batchMeasurement(Number(count));
      return [['時計と記録',tick(result.overhead)],['実際の仕事',tick(result.work)],['一回あたり',tick(result.average)]];
    },[{count:'1'},{count:'10'}]),
  measurement('仕掛けをその日の初めて使うとき、準備に三拍かかります。二つの道具は同じ仕掛けを使います。先に試す方を入れ替え、先に一度慣らした場合とも比べよう。',
    [['start','仕掛けの支度',{cold:'慣らさずに測る',warm:'一度慣らしてから測る'}],
      ['order','先に測る方',{a:'甲',b:'乙'}]],
    ({start,order})=>{
      const a=2+(start==='cold'&&order==='a'?3:0),b=2+(start==='cold'&&order==='b'?3:0);
      return [['甲',tick(a)],['乙',tick(b)],['最初に測った方',order==='a'?'甲':'乙']];
    },[{start:'cold',order:'a'},{start:'cold',order:'b'},{start:'warm',order:'b'}]),
  measurement('注文を受けてから品を渡すまでには手順が三つあります。道具が数を作る間だけと、旅人が注文を預けて待つ間の両方を数えよう。',
    [['span','時計を回す範囲',{work:'道具が数を作る間',visitor:'注文を受けてから品を渡すまで'}]],
    ({span})=>{
      const steps=[['帳面を開く',3],['数を作る',2],['品を届ける',4]];
      const included=span==='work'?steps.slice(1,2):steps;
      return [['時計に入れた仕事',included.map(([name])=>name).join('、')],
        ['時計の時間',tick(included.reduce((sum,[,time])=>sum+time,0))]];
    },[{span:'work'},{span:'visitor'}]),
]);

export const workshopMeasureTheWork={
  'workshop-test-one-ledger-setting':ledger,
  'workshop-did-we-actually-time-the-work':clocks,
};
