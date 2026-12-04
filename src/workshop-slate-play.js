import {assign,binding,initial,inside,outside,stored} from './workshop-name-boxes.js';
import {bindUses,caller,centre,outer,resolve,runCounters,update,uses} from './workshop-binding-paths.js';
import {calculate,freshCounters,fromBaskets,globalUpdates} from './workshop-shared-lanterns.js';
import {changingConditions,followWith,measurement,playEvents} from './workshop-measurements.js';

const slates={A:'大机の黒板',B:'小机の黒板',C:'規則の石板'};
const tags={x:'「灯」の札',y:'「しるし」の札',limit:'「きまり」の札'};
const areas={inside,outside};
const route=measurement('工房の大机で「灯」と「しるし」の札をたどると、同じ黒板に行き着きます。奥の小机にも「灯」の札を置きました。どちらの机で札を探し始めるかを替え、たどり着いた板と、そこに書かれた数を見よう。',
 [['area','探し始める机',{outside:'入り口の大机',inside:'奥の小机'}]],
 ({area})=>['x','y'].map(name=>[
  tags[name],slates[binding(areas[area],name).location]+'に「'+stored(areas[area],initial,name)+'」',
 ]),[{area:'outside'},{area:'inside'}]);
const writable=measurement('黒板の数を7に書き替える仕事を頼まれました。小机で「灯」の札、灯の数に1を足す指示、「きまり」の札を選び、どれが書き込む先を指すか試そう。',
 [['target','使う札',{direct:'「灯」',add:'灯の数に1を足す',limit:'「きまり」'}]],
 ({target})=>{
  const name=target==='direct'?'x':'limit';
  if(target==='add')return [['計算で出た数',stored(inside,initial,'x')+1],['新しい数を書ける板','指定されていない']];
  const {location,writable}=binding(inside,name);
  const slate=writable?assign(inside,initial,name,7):initial;
  return [['札をたどった先',slates[location]],['そこにある数',slate.get(location)],['7を書けたか',writable?'書けた':'書き替えの許可がない']];
 },[{target:'direct'},{target:'add'},{target:'limit'}]);
const writeOrder=playEvents([{
 prompt:'大机の黒板に「2」、小机の黒板に「9」と書いてあります。小机で「灯」を読んで1を足し、「しるし」の札が指す板へ書こう。そのあと「しるし」を読んで1を足し、「灯」の札が指す板へ書こう。',
 controls:{markA:'「灯」に1を足し、「しるし」の板へ書く',markB:'「しるし」に1を足し、「灯」の板へ書く'},
 start:()=>({written:initial,history:[]}),
 send(state,action){
  const from=action==='markA'?'x':'y',to=action==='markA'?'y':'x';
  const value=stored(inside,state.written,from)+1;
  const finished=assign(inside,state.written,to,value);
  return {written:finished,history:[...state.history,action],note:slates[binding(inside,to).location]+'に「'+value+'」と書きました。'};
 },
 read:state=>[['大机の黒板',state.written.get('A')],['小机の黒板',state.written.get('B')],
  ['大机にある「灯」の札で読む数',stored(outside,state.written,'x')]],
 checks:{'「しるし」の板に10、そのあと「灯」の板に11を書いた控え':state=>state.history.join(',')==='markA,markB'},
}]);
const nameBoards=followWith(changingConditions([route,writable]),writeOrder);

const find=measurement('リラが指示を書いた机には灯りの控えが10。仕事を頼みに来た人の机には1と書かれています。指示を書いた辺りから探す時と、頼む人の机から探す時を比べよう。',
 [['route','探し始める場所',{written:'指示を書いた辺り',caller:'仕事を頼む人の机'}]],
 ({route})=>[['見つかった控え',resolve(route==='written'?[outer,centre]:[caller,outer,centre],'lantern')]],
 [{route:'written'},{route:'caller'}]);
const counters=measurement('灯りが一つ点くたび、台の二枚の札に一つずつ足します。片方は作業のたびに書き直し、もう片方は前の作業の数を残します。一度目と二度目の札を比べよう。',
 [['turn','どの作業の控えを開くか',{'1':'一度目','2':'二度目'}]],
 ({turn})=>{
  const [,temporary,remembered]=runCounters()[Number(turn)-1];
  return [['作業が始まると0に戻す札',temporary],['先の作業から残す札',remembered],
   ['札を読める所','二枚ともこの作業台だけ']];
 },[{turn:'1'},{turn:'2'}]);
const stages={local:'この机',enclosing:'一つ外側の机',global:'工房の入口'};
const change=measurement('三か所に灯りの数を書いた板があります。増えた灯りを、手元、一つ外、工房の入口のどれに書くかを決め、一つずつ試そう。',
 [['place','灯りを一つ足す場所',stages]],
 ({place})=>{
  const [,desk,outer,all]=update(place);
  return Object.values(stages).map((label,i)=>[label,[desk,outer,all][i]]);
 },[{place:'local'},{place:'enclosing'},{place:'global'}]);
const reading=measurement('指示書の途中に、同じ「灯」と書いた別の札が出てきます。札が置かれる前、奥の台で札を置いたあと、外に戻ったあとで、どの札が見つかるか調べよう。',
 [['place','探すところ',{before:'奥に入った直後',inside:'奥の札を置いたあと',outside:'大机へ戻ったあと',early:'まだ油の札が置かれていない所'}]],
 ({place})=>{
  const [use,target]=bindUses(uses)[{before:1,inside:2,outside:3,early:0}[place]];
  return [['探す欄',use.replace('lantern','灯').replace('oil','油')],
   ['見つかった札',target==='この地点には宣言がない'?'まだ置かれていない':target+'で置いた札']];
 },[{place:'before'},{place:'inside'},{place:'outside'},{place:'early'}]);

const whole=measurement('工房の共用の札には、灯りが10と書かれています。2を足した後、別の仕事で3を足すときに、共用の札を引き続き使うか、最初の10から数えるかを替えよう。',
 [['method','次の仕事の数え方',{common:'共用の札をそのまま読む',own:'新しい仕事は元の10から数える'}]],
 ({method})=>{
  const [first,second,last]=method==='common'?globalUpdates():[calculate(10,2).next,calculate(10,3).next,10];
  return [['はじめの仕事の答え',first],['次の仕事の答え',second],['共用の札に残る数',last]];
 },[{method:'common'},{method:'own'}]);
const separate=measurement('二つの作業台に数取りの札を一枚ずつ作りました。それぞれ10から数えます。片方に2を足してから、次は同じ台に3を足すか、別の台に足してみよう。',
 [['desk','次に3を足す台',{same:'最初と同じ台',other:'最初と別の台'}]],
 ({desk})=>{
  const a=freshCounters(),b=freshCounters();
  a(2);
  (desk==='same'?a:b)(3);
  return [['一台目の控え',a(0)],['二台目の控え',b(0)]];
 },[{desk:'same'},{desk:'other'}]);
const alias=measurement('一枚の黒板に「10」と書き、最初の札からひもを結びます。二枚目の札から同じ板へ結ぶ場合と、10を書いた別の板へ結ぶ場合を試そう。一枚目の札からたどって2を足したあと、二枚目からどんな数が読めるかな。',
 [['board','二枚目の札の結び先',{same:'一枚目と同じ黒板',copy:'同じ数を書いた別の黒板'}]],
 ({board})=>{
  const [first,second]=fromBaskets(board==='same');
  return [['一枚目の札で読む数',first],['二枚目の札で読む数',second]];
 },[{board:'same'},{board:'copy'}]);
const repair=measurement('数える係には毎回、最初の数と足す数の二枚を渡します。最初に10と2を渡したあと、次の仕事に10を渡す場合と、最初の答えを引き継ぐ場合を試そう。',
 [['input','次に3を足すとき渡す札',{own:'最初と同じ10',prior:'最初の仕事でもらった答え'}]],
 ({input})=>{
  const first=calculate(10,2);
  const second=calculate(input==='own'?10:first.next,3);
  return [['最初の答え',first.next],['次に出た答え',second.next]];
 },[{input:'own'},{input:'prior'}]);

export const workshopSlatePlay={
 'workshop-name-boxes':nameBoards,
 'workshop-binding-paths':changingConditions([find,counters,change,reading]),
 'workshop-shared-lanterns':changingConditions([whole,separate,alias,repair]),
};
