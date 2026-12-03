import {virtualWorks} from './virtual-machines.js';
import {isolationResult} from './vm-isolation.js';
import {createWorkingTrial,workingNeedsVictim,workingPages,workingStep} from './working-set.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const layouts={containersNew:'今の土台を共用する',containersOld:'昔の土台を共用する',machines:'部屋ごとに別の土台を置く'};
function tools(layout){
  const host=layout==='containersOld'?'v1':'v2';
  const versions={host,guests:{old:'v1',new:'v2'}};
  return [virtualWorks(layout,versions,'old'),virtualWorks(layout,versions,'new')];
}
const foundations=measurement('月の道具は昔の土台で、星の道具は今の土台で動きます。昔の土台を共用する場合、今の土台を共用する場合、部屋ごとに違う土台を置く場合を比べよう。',
  [['layout','土台',layouts]],({layout})=>{
    const [moon,star]=tools(layout);
    return [['月の道具',moon?'動いた':'止まった'],['星の道具',star?'動いた':'止まった']];
  },Object.keys(layouts).map(layout=>({layout})));

const modes={shared:'共用し、星から使う',capped:'月と星に二つずつ貸す'};
const tables=measurement('台は四つです。星が休むときと三件頼むときで、共用の台を星から使う場合と、二つずつ分ける場合を比べよう。',
  [['mode','台の貸し方',modes],['load','星の注文',{idle:'休み',busy:'三件'}]],({mode,load})=>{
    const {a,b}=isolationResult(mode,load);
    return [['月が仕上げた数',a],['星が仕上げた数',b],['使わなかった台',4-a-b]];
  },['shared','capped'].flatMap(mode=>['idle','busy'].map(load=>({mode,load}))));

const limits=measurement('星の係が月の台帳を調べます。台帳を見せない場合と、星に貸す台を減らす場合で、何が変わるか別々に試そう。',
  [['record','台帳の許し',{open:'星にも見せる',closed:'月の係だけに見せる'}],['mode','台の貸し方',modes]],({record,mode})=>
    [['月の台帳を開けるか',record==='open'?'開けた':'開けない'],['星が使える台',isolationResult(mode,'busy').b]],
  [{record:'open',mode:'shared'},{record:'closed',mode:'shared'},{record:'closed',mode:'capped'}]);

const orders=measurement('星に三件の注文が来ました。月と星の道具を両方動かしながら、月が二件仕上げられるように、土台と台の貸し方を調整しよう。',
  [['layout','土台',{containersNew:layouts.containersNew,machines:layouts.machines}],['mode','台の貸し方',modes]],
  ({layout,mode})=>{
    const [moon,star]=tools(layout);
    const {a}=isolationResult(mode,'busy');
    const result=!moon?'月の道具が動かない':!star?'星の道具が動かない':a<2?'月の仕事が一件しか進まない':'両方が動き、月が二件進んだ';
    return [['月が仕上げた数',moon?a:0],['注文への返事',result]];
  },[{layout:'containersNew',mode:'shared'},{layout:'machines',mode:'shared'},{layout:'machines',mode:'capped'}]);

const spaces={two:'台二つ',three:'台三つ'};
function fetches(space){
  let s=createWorkingTrial(space);
  while(s.index<workingPages.length){
    const action=workingNeedsVictim(s)?'victim:'+s.order[0]:'read';
    s=workingStep(s,action);
  }
  return s.faults+'回';
}
const pages=measurement('二つの部屋で、帳面「甲、乙、丙」をこの順に三巡読みます。それぞれに台を二つ置く場合と三つ置く場合で、帳面を取り寄せた回数を比べよう。',
  [['space','一部屋で使う台',spaces]],({space})=>
    [['一部屋で取り寄せた回数',fetches(space)]],[{space:'two'},{space:'three'}]);

const handling=measurement('足し算を二回し、次に台を一つ増やす頼みを出します。全部を管理人に頼む場合、台の割当てだけ頼む場合、全部を部屋に任せる場合を順に試そう。',
  [['method','管理人へ渡す仕事',{all:'全部渡す',needed:'台の割当てだけ渡す',free:'全部を部屋に任せる'}]],({method})=>{
    const work=[{name:'足し算',value:2+3},{name:'足し算',value:1+5},{name:'台の割当て'}];
    const forwarded=work.filter(item=>method==='all'||method==='needed'&&item.name==='台の割当て');
    const controlled=forwarded.some(item=>item.name==='台の割当て');
    return [['二回の足し算',work.flatMap(item=>item.value??[]).join('、')],['扉と棚の管理',controlled?'管理人が守る':'割当てを各部屋で変えられる'],
      ['管理人に渡した仕事',forwarded.length+'件']];
  },['all','needed','free'].map(method=>({method})));

const duties=measurement('同じ工房の中でも、普通にできる足し算、台を増やす願い、部屋の印を尋ねる仕事は誰が引き受けるでしょう。一つずつ頼んで確かめよう。',
  [['task','試す仕事',{sum:'二と三を足す',limit:'作業台を増やしてもらう',status:'自分の部屋の印を尋ねる'}]],({task})=>{
    const byRoom=task==='sum';
    const reply={sum:'足し算の答えは'+(2+3),limit:'新しい台を貸せるか管理人が決める',status:'内側の部屋に合う印を管理人が返す'};
    return [['仕事を受ける人',byRoom?'内側の係':'外の部屋の管理人'],['返事',reply[task]]];
  },['sum','limit','status'].map(task=>({task})));

const inside=measurement('外の部屋の管理人に、部屋を作る許しを頼んでみよう。内側を開けたら、台が二つの場合と三つの場合で、読むたびに帳面を取り寄せる回数を比べてね。',
  [['support','外の管理人が部屋を貸すか',{no:'貸さない',yes:'貸す'}],['space','内側の部屋で使う台',spaces]],({support,space})=>
    [['内側の部屋',support==='yes'?'開いた':'開けない'],['取り寄せた回数',support==='yes'?fetches(space):'まだ試せない']],
  [{support:'no',space:'two'},{support:'yes',space:'two'},{support:'yes',space:'three'}]);

export const workshopWorkroomModels={
  'workshop-give-each-workroom-the-power-it-needs':changingConditions([foundations,tables,limits,orders]),
  'workshop-make-a-workroom-inside-a-workroom':changingConditions([pages,handling,duties,inside]),
};
