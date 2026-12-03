import {instructionCards,instructionExecute,instructionFullRun} from './instruction-cards.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),pending:(i,state)=>scenes[i].pending(0,state),
  };
}

const order=['load','jump','add','store','halt'];
const insLabel=new Map(Object.values(instructionCards).map(card=>[card.code,card.label.replace('封印','石の数')]));
const connectionSteps=[
  {action:'start',label:'北から南に呼びかける',early:'呼びかけから始める',north:'返事を待つ',south:'呼びかけを受け取った'},
  {action:'connect',label:'南が答え、便りを通せるようにする',early:'まだ呼びかけていない',north:'便りを送れる',south:'便りを送れる'},
  {action:'close',label:'北が送り終え、南が受け取ったと返す',early:'まだ便りを通せるようにしていない',north:'送るのをやめ、南の便りを待つ',south:'北からの便りは終わり、自分は送れる'},
  {action:'reply',label:'南も送り終え、北が受け取ったと返す',early:'北が送り終えるのを待つ',north:'受取りも終わって待機',south:'窓口を閉じた'},
  {action:'wait',label:'北の待ち時間を終える',early:'最後の返事を受け取っていない',north:'窓口を閉じた',south:'窓口を閉じた'},
];
const tick=value=>value+'拍';
const memory=stages([
  event({
    prompt:'石の数を0にして札を二枚動かし、次の札の番号を記そう。今度は石の数を3に替え、同じ二枚を動かしてね。',
    controls:{zero:'石の数を0にして初めに戻す',three:'石の数を3にして初めに戻す',advance:'次の札を一枚動かす'},
    start:()=>({value:0,steps:0}),
    send(state,action){
      if(action!=='advance')return {value:action==='zero'?0:3,steps:0,note:'別の石で初めに戻った。'};
      if(instructionExecute(order,state.value,state.steps).status==='halt')return {...state,note:'仕掛けは止まっている。'};
      return {...state,steps:state.steps+1,note:'札を一枚動かした。'};
    },
    read:state=>{
      const position=instructionExecute(order,state.value,state.steps);
      return [['最初の石',state.value],['動かした札',position.last?insLabel.get(position.last.opcode):'まだない'],
        ['次の札',position.status==='halt'?'止まった':position.pc+'番'],['途中の数',position.acc]];
    },
    checks:{'0の石で条件の札を動かす':s=>s.value===0&&s.steps===2,'3の石で条件の札を動かす':s=>s.value===3&&s.steps===2},
  }),
  condition(measurement('工房の約束は「0なら変えず、ほかの数には2を足す」です。0と3の石を使い、仕掛けの答えが約束と合うか調べよう。',
    [['seed','最初の石',{zero:'0',three:'3'}]],
    ({seed})=>{
      const value=seed==='zero'?0:3;
      return [['仕掛けの答え',instructionFullRun(order,value).value],['約束に従った答え',value===0?0:value+2]];
    },[{seed:'zero'},{seed:'three'}])),
  event({
    prompt:'北と南の窓口で便りを通します。まず呼びかけずにつなぐとどうなるか試してね。次は北が呼びかけ、便りを通し、北、南の順で送り終えよう。',
    controls:Object.fromEntries(connectionSteps.map(({action,label})=>[action,label])),
    start:()=>({done:0,early:false,note:'まだ何も届いていない'}),
    send(state,action){
      const index=connectionSteps.findIndex(step=>step.action===action);
      if(index!==state.done)return {...state,early:state.early||index>state.done,note:index>state.done?connectionSteps[index].early:'その手順は済んでいる'};
      return {...state,done:index+1,note:'北と南の様子を更新した'};
    },
    read:state=>{
      const here=connectionSteps[state.done-1];
      return [['北',here?.north??'呼びかけ前'],['南',here?.south??'窓口で待つ'],['知らせ',state.note]];
    },
    checks:{'手順を飛ばして分からない返事を見る':s=>s.early,'北は最後の返事を受けて待つ':s=>s.done===4},
  }),
  condition(measurement('便りを通す間、北だけ先に送り終えた直後、南も送り終えた直後を見てね。どちらの窓口に便りが送れるかな。',
    [['at','のぞく時点',{live:'北と南が便りを通し始めた',half:'北が送り終え、南が確認した',done:'南も送り終え、北が確認した'}]],
    ({at})=>{
      const {north,south}=connectionSteps[{live:1,half:2,done:3}[at]];
      return [['北',north],['南',south],['今できること',{live:'どちらも便りを送れる',half:'北だけ返事を待つ',done:'南は窓口を閉じた'}[at]]];
    },['live','half','done'].map(at=>({at})))),
]);

const panels=[2,5,3,4,1,6];
const panelValue=panel=>2*panel+1;
const total=queue=>queue.reduce((sum,panel)=>sum+panelValue(panel),0);
const workers=['a','b','c'];
const crewNames={a:'一人目',b:'二人目',c:'三人目'};
const crewTime=(count,people)=>Math.ceil(count/people)+1;
const counting=stages([
  event({
    prompt:'一人で板を一枚ずつ仕上げます。最初の一枚を仕上げたときと、六枚全部が終わったときに合計を記そう。',
    controls:{tick:'次の板を仕上げる',reset:'最初の板へ戻る'},start:()=>({done:0}),
    send(state,action){
      const done=action==='reset'?0:Math.min(state.done+1,panels.length);
      return {done,note:done?done+'枚目までを仕上げた。':'一枚目に戻した。'};
    },
    read:s=>[['仕上がった板',s.done+'枚'],['合計',total(panels.slice(0,s.done))]],
    checks:{'最初の一枚を記す':s=>s.done===1,'六枚の合計を記す':s=>s.done===panels.length},
  }),
  event({
    prompt:'板を渡す前に集計すると何が足りないかな？　次に六枚を三人に二枚ずつ渡してね。一拍ごとに一人が一枚を仕上げるので、全員が済んでから数を合わせよう。',
    controls:{a:'次の板を一人目へ渡す',b:'次の板を二人目へ渡す',c:'次の板を三人目へ渡す',tick:'全員の手を一拍進める',collect:'担当ごとの数を合わせる',reset:'板を全部戻す'},
    start:()=>({given:0,queues:{a:[],b:[],c:[]},work:{a:[],b:[],c:[]},combined:null,early:false}),
    send(s,action){
      if(action==='reset')return {given:0,queues:{a:[],b:[],c:[]},work:{a:[],b:[],c:[]},combined:null,early:s.early,note:'板を入口へ戻した。'};
      if(action==='tick'){
        const queues={},work={};
        for(const who of workers){
          const [panel,...remaining]=s.queues[who];
          queues[who]=remaining;
          work[who]=panel===undefined?s.work[who]:[...s.work[who],panel];
        }
        return {...s,queues,work,note:'それぞれの担当が板を一枚まで仕上げた。'};
      }
      if(action==='collect'){
        const remaining=panels.length-workers.reduce((sum,who)=>sum+s.work[who].length,0);
        return remaining?{...s,early:true,note:'まだ板が残っている。残り'+remaining+'枚'}:
          {...s,combined:workers.reduce((sum,who)=>sum+total(s.work[who]),0),note:'三人の数がそろった。'};
      }
      if(s.given===panels.length)return {...s,note:'用意した板は全部渡した。'};
      return {...s,given:s.given+1,queues:{...s.queues,[action]:[...s.queues[action],panels[s.given]]},note:crewNames[action]+'に板を渡した。'};
    },
    read:s=>[
      ...workers.map(who=>[crewNames[who],s.queues[who].length+'枚待ち・担当分の合計 '+total(s.work[who])]),
      ['合計',s.combined??'集計前'],['工房からの知らせ',s.note??'まだ誰も始めていない'],
    ],
    checks:{'仕事が残っているうちに数を合わせようとする':s=>s.early,
      '三人が二枚ずつ仕上げて48を得る':s=>workers.every(who=>s.work[who].length===2)&&s.combined===48},
  }),
  condition(measurement('六枚の板は、一枚を仕上げるのに一拍、最後に数を合わせるのにも一拍かかります。一人と三人で全体の時間を比べよう。',
    [['crew','担当',{one:'一人',three:'三人'}]],
    ({crew})=>[['そろうまで',tick(crewTime(6,crew==='one'?1:3))],['板六枚の合計',total(panels)]],[{crew:'one'},{crew:'three'}])),
  condition(measurement('人に板を渡す手間も数えます。三人に分けると二拍の手間がかかる場合、板が一枚の日と十二枚の日では何人が早いでしょう？',
    [['count','仕事量',{few:'一枚',many:'十二枚'}]],
    ({count})=>{
      const boards=count==='few'?1:12,one=crewTime(boards,1),three=crewTime(boards,3)+2;
      return [['一人',tick(one)],['三人',tick(three)],['早く済む組',one<three?'一人の方が早い':'三人の方が早い']];
    },[{count:'few'},{count:'many'}])),
]);

export const workshopDispatchAndCounters={
  'workshop-machines-keeping-their-place':memory,
  'workshop-count-the-same-panels':counting,
};
