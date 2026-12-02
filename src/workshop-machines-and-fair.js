import {tileRun,scheduleOps,scheduleReplay} from './instruction-tiles-workshop.js';
import {allocationCheck,allocationPlaces} from './register-allocation.js';
import {suggestions,fixtures,fits} from './workshop-reviewed-suggestions.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=s=>changingConditions([s]);
const event=s=>playEvents([s]);
function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    controls:s=>scenes[s].controls(0),start:s=>scenes[s].start(0),
    apply:(state,a,s)=>scenes[s].apply(state,a,0),view:(state,s)=>scenes[s].view(state,0),
    complete:(s,state)=>scenes[s].complete(0,state),pending:(s,state)=>scenes[s].pending(0,state),
  };
}
const yes=ok=>ok?'はい':'いいえ';
const production=[
  ['replace','札の名前を数字に直す','足す数を3と書いた指示'],
  ['fold','条件と計算を分ける','数を調べ、足す部分と0を返す部分に分けた指示'],
  ['branch','進む先をつなぐ','二つの道を持つ見取り図'],
  ['etch','仕掛けが使える札を作る','仕掛けごとの合図札'],
  ['join','足す部品をつなぐ','仕掛けを試せる'],
];
const digits=['input','最初の数',{four:'4',zero:'0',below:'−1'}];
const valueFor={four:4,zero:0,below:-1};
const translation=stages([
  event({
    prompt:'「増やす」と書いた札を読み解き、条件を分けて、仕掛けが使える札を作ります。順を替えるとどこで止まるか確かめ、部品までつなごう。',
    controls:Object.fromEntries(production.map(([id,label])=>[id,label])),
    start:()=>({count:0,blocked:false,next:'札を読む前'}),
    send(s,a){
      const i=production.findIndex(([id])=>id===a);
      if(i===s.count)return {count:i+1,blocked:false,next:'次の仕事を用意できた。'};
      if(i>s.count)return {...s,blocked:true,next:'先に'+production[s.count][1]};
      return {...s,next:'この仕事は済んでいる。'};
    },
    read:s=>[['今の状況',s.next],['仕上がった指示',production[s.count-1]?.[2]??'まだ手を付けていない']],
    checks:{
      '札を読める形にする前に条件を分けると止まる':s=>s.blocked&&s.count===0,
      '指示を読み解き、部品まで順につなぐ':s=>s.count===production.length,
    },
  }),
  condition(measurement('一台は0以下で横へ進み、もう一台は正の数で横へ進みます。両方へ4と0を入れ、横へ進む条件が違っても同じ答えになるか見てね。',
    [['machine','仕掛け',{straight:'0以下で道を替える台',turn:'正の数で道を替える台'}],digits],({machine,input})=>{
      const value=valueFor[input];
      const turned=machine==='straight'?value<=0:value>0;
      const adds=machine==='straight'?!turned:turned;
      return [['通った道',turned?'横へ進んだ':'まっすぐ進んだ'],['した仕事',adds?'3を足した':'0を返す'],
        ['返した数',adds?value+3:0]];
    },['straight','turn'].flatMap(machine=>['four','zero'].map(input=>({machine,input}))))),
  condition(measurement('仕掛けは「足す部品」を呼びます。まだつないでいない場合、同じ印の部品で2を足す場合、3を足す場合を比べ、つないだあとに三つの数で確かめよう。',
    [['part','つなぐ部品',{missing:'まだつながない',wrong:'同じ印で2を足す部品',add:'同じ印で3を足す部品'}],digits],
    ({part,input})=>{
      if(part==='missing')return [['部品','つながっていない']];
      const value=valueFor[input];
      return [['部品','印が合い、つながった'],['返した数',value>0?value+(part==='add'?3:2):0]];
    },[{part:'missing',input:'four'},{part:'wrong',input:'four'},...Object.keys(valueFor).map(input=>({part:'add',input}))])),
]);

const device=['device','仕掛け',{star:'星印の仕掛け',wind:'羽印の仕掛け'}];
const ports={star:{places:['赤','青'],output:'星'},wind:{places:['羽','雲'],output:'羽'}};
const score=(a,b)=>a*10+b;
const handIn=stages([
  condition(measurement('二つの数を渡すとき、先の数と後の数を入れる口が仕掛けによって違います。口の印をたどり、答えがどこへ戻るかを調べよう。',
    [device],({device})=>{
      const {places,output}=ports[device];
      return [['4を渡す口',places[0]],['7を渡す口',places[1]],['答えが出る口',output]];
    },[{device:'star'},{device:'wind'}])),
  condition(measurement('最初の数を10倍し、次の数を足します。4と7の置き方を逆にした場合と、口の決まりに合わせた場合を比べよう。',
    [device,['route','数字を置く順',{swap:'二つを逆の口に入れる',aligned:'最初と次の口をそろえる'}]],({device,route})=>{
      const [a,b]=route==='swap'?[7,4]:[4,7];
      const {places,output}=ports[device];
      const entries=new Map([[places[0],a],[places[1],b]]);
      return [['仕掛けが読んだ順',places.map(key=>entries.get(key)).join(' → ')],['答えが出た口',output],
        ['答え',score(...places.map(key=>entries.get(key)))]];
    },[{device:'star',route:'swap'},{device:'star',route:'aligned'},{device:'wind',route:'aligned'}])),
  condition(measurement('同じ合図で5を渡します。今つないである道具に合わせて、使う手順が選ばれます。道具を替えて出る数を比べよう。',
    [['tool','つなぐ道具',{small:'普段の道具',tall:'背の高い道具'}]],({tool})=>{
      const add={small:10,tall:20}[tool];
      return [['選ばれた手順',add+'を足す'],['返った数',5+add]];
    },[{tool:'small'},{tool:'tall'}])),
  event({
    prompt:'仕掛けが読む印は、どの仕事にも共通です。仕事を始めると控えを取り、別に借りた箱は片付けるまで残ります。仕事を終え、最後に箱を返して、何が残るか確かめよう。',
    controls:{begin:'仕事を始め、控えに4を書く',return:'仕事を終えて控えを外す',clear:'借りた箱を返す',reset:'仕事を始める前に戻す'},
    start:()=>({frame:null,borrowed:false}),
    send(s,a){
      if(a==='reset')return {frame:null,borrowed:false,note:'初めの状態に戻した。'};
      if(a==='begin')return {frame:4,borrowed:true,note:'仕事を始めて箱を借りた。'};
      if(a==='return'&&s.frame!==null)return {...s,frame:null,note:'仕事の控えを外した。'};
      if(a==='clear'&&s.frame===null&&s.borrowed)return {...s,borrowed:false,note:'借りた箱を返した。'};
      return {...s,note:'先に仕事を始め、控えを外してから箱を返そう。'};
    },
    read:s=>[['みんなが使う印','残っている'],['仕事の控え',s.frame??'なし'],['借りた箱',s.borrowed?'あり':'なし']],
    checks:{
      '仕事の控えを出し、箱を借りる':s=>s.frame===4&&s.borrowed,
      '控えは外れ、借りた箱は残る':s=>s.frame===null&&s.borrowed,
      '箱を返しても共通の印は残る':s=>s.frame===null&&!s.borrowed&&s.note==='借りた箱を返した。',
    },
  }),
]);

const scheduleControls={...scheduleOps,reset:'札を並べる前に戻す'};
const machineWork=stages([
  condition(measurement('渡した数を二倍して1を足す仕事です。3を入れ、先に足す場合と二倍してから足す場合を比べよう。一枚で二つの仕事をする札も使ってみてね。',
    [['machine','機関',{basic:'二枚の札を使う機関',fused:'一枚で二つできる機関'}],
      ['order','使う札',{wrong:'1を足し、二倍する',correct:'二倍し、1を足す',fused:'二倍して1を足す札一枚'}]],({machine,order})=>{
      if(machine==='basic'&&order==='fused')return [['使える札','この機関はその札を読めない']];
      const sequence={wrong:['add','double'],correct:['double','add'],fused:['fused']}[order];
      const trace=tileRun(machine,sequence,3);
      return [['数字の移り変わり',trace.join(' → ')],['答え',trace.at(-1)]];
    },[{machine:'basic',order:'wrong'},{machine:'basic',order:'correct'},{machine:'fused',order:'fused'}])),
  event({
    prompt:'二つの数を読む札は、出してから二刻たつと使えます。先に足そうとして止まるところを確かめ、一刻待つ場合と、別の印を作る場合を比べてね。',
    controls:scheduleControls,start:()=>({history:[],blocked:false}),
    send(s,a){
      if(a==='reset')return {history:[],blocked:false,note:'札を並べ直せるようにした。'};
      const history=[...s.history,a];
      try{
        scheduleReplay(history);
        return {history,blocked:false,note:'札を一枚加えた。'};
      }catch{
        return {...s,blocked:a==='add'&&!s.history.includes('add'),note:'この順では札を出せない。'};
      }
    },
    read:s=>[['使った刻',s.history.length],['札の並び',s.history.map(id=>scheduleOps[id]).join(' → ')||'なし'],
      ['使えない札',s.blocked?'足すための数字がまだ届いていない':'なし']],
    checks:{
      '最初は足す数字が間に合わない':s=>s.blocked,
      '空きを一刻作り、五刻で終える':s=>s.history.length===5&&s.history.includes('wait')&&scheduleReplay(s.history).complete,
      '空きに別の仕事を置き、四刻で終える':s=>s.history.length===4&&scheduleReplay(s.history).complete,
    },
  }),
  event({
    prompt:'小箱は二つです。A・B・Cは同じ時に要り、CとDも同じ時に使います。それぞれの値を置く小箱を選び、小箱が足りない分を棚に一つだけ置こう。',
    controls:Object.fromEntries(['A','B','C','D'].flatMap(name=>Object.entries(allocationPlaces).map(([place,label])=>
      [name.toLowerCase()+':'+place,name+' → '+label]))),
    start:()=>({places:['r1','r1','r2','r1']}),
    send(s,a){
      const [name,place]=a.split(':');
      return {places:s.places.with('abcd'.indexOf(name),place),note:'数字の置き場所を移した。'};
    },
    read:s=>{
      const result=allocationCheck('triangle',s.places);
      return [['置き場所の点検',result.ok?'ぶつからず、棚は一つ':result.reason==='conflict'?'同じ時に要る数字がぶつかる':'棚に置いた数が多い'],
        ...s.places.map((place,i)=>['ABCD'[i]+'の行き先',allocationPlaces[place]])];
    },
    checks:{
      '同じ時に要る数字を同じ小箱に入れたときも調べる':s=>allocationCheck('triangle',s.places).reason==='conflict',
      '数字を置き分け、棚を一つだけ使う':s=>allocationCheck('triangle',s.places).ok,
    },
  }),
  condition(measurement('数を写してから二倍にする仕事と、並んだ印をふるいで残す仕事があります。余分な写しやふるいを除いても、元の答えと同じか調べよう。',
    [['job','仕事',{copy:'数を写してから二倍にする',marks:'並んだ印の右端を残す'}],
      ['plan','手順',{full:'全部の札を通る',short:'余分な札を省く'}]],({job,plan})=>{
      const original=job==='copy'?[n=>n,n=>n*2]:[n=>n&15,n=>n&3];
      const chosen=plan==='short'?original.slice(1):original;
      const apply=(cards,value)=>cards.reduce((n,work)=>work(n),value);
      const inputs=[0,5,19],actual=inputs.map(n=>apply(chosen,n));
      return [['通った手順',chosen.length+'枚'],['答え',actual.join('、')],
        ['答えが合う',yes(actual.every((n,i)=>n===apply(original,inputs[i])))]];
    },['copy','marks'].flatMap(job=>['full','short'].map(plan=>({job,plan}))))),
]);

const candidateField=['candidate','届いた案',{rough:'そのままの名前で重複を除く案',clean:'空白を除き、受付順に残す案',letters:'空白を除き、名前順に並べる案'}];
const candidates={rough:suggestions[0],clean:suggestions[1],letters:suggestions[2]};
const cards={padding:fixtures[0],arrival:fixtures[1],empty:fixtures[2]};
const names=values=>values.map(name=>'「'+name.replaceAll('lamp','灯り').replaceAll('path','道').replaceAll(' ','□')+'」').join('、')||'札なし';
const listCheck=(card,apply)=>{
  const copy=[...card.input];
  const outcome=apply(copy);
  return [['渡した札',names(card.input)],['出てきた控え',names(outcome)],['見本の控え',names(card.expected)],
    ['見本と合う',yes(fits(outcome,card.expected))],['元の札に手を加えた',yes(!fits(copy,card.input))]];
};
const fair=changingConditions([
  measurement('控えに残す決まりを組みます。両端の空白を取って、空欄と重複を除き、残した札を受付順に並べたいです。「□」は余分な空白です。決まりを替え、見本に合うか確かめよう。',
    [['spaces','空白の扱い',{keep:'空白を残す',trim:'両端の空白を取る'}],
      ['order','控えの順',{letters:'名前順',arrival:'受付順'}]],({spaces,order})=>{
      const board={input:[' path',' lamp','path ',' ','lamp'],expected:['path','lamp']};
      return listCheck(board,input=>{
        const output=[...new Set(input.map(name=>spaces==='trim'?name.trim():name).filter(Boolean))];
        return order==='letters'?output.toSorted():output;
      }).map(([key,value])=>[key==='見本と合う'?'受付の見本と合う':key,value]);
    },[{spaces:'keep',order:'letters'},{spaces:'trim',order:'letters'},{spaces:'trim',order:'arrival'}]),
  measurement('三つの案を同じ見本で動かします。空白がある札と、受付順と名前順が違う札を使うと、どの案で結果が変わるか見てね。空欄だけの札も試そう。',
    [candidateField,['card','試す見本',{padding:'余分な空白と重複',arrival:'受付順と名前順が異なる',empty:'空欄だけ'}]],
    ({candidate,card})=>listCheck(cards[card],candidates[candidate].apply),
    [{candidate:'rough',card:'padding'},{candidate:'letters',card:'arrival'},
      ...Object.keys(cards).map(card=>({candidate:'clean',card}))]),
  measurement('採用する案を選ぶ前に、同じ三つの見本でまとめて確かめます。受付の控えが合う案を選び、どこまで試したか分かる記録を残そう。',
    [candidateField,['scope','記録する範囲',{all:'将来の札もすべて確認済み',tested:'この三つの見本で確認済み'}]],({candidate,scope})=>{
      const apply=candidates[candidate].apply;
      const accepted=fixtures.filter(({input,expected})=>{
        const copy=[...input];
        return fits(apply(copy),expected)&&fits(copy,input);
      }).length;
      const note=scope==='all'?'まだ試していない札があるため、この記録は残せない':
        accepted===fixtures.length?'この三つの見本で確認済み':'見本と異なる答えがある';
      return [['一致した見本',accepted+' / '+fixtures.length+'件'],['受付に残す記録',note]];
    },[{candidate:'rough',scope:'all'},{candidate:'clean',scope:'all'},{candidate:'clean',scope:'tested'}]),
]);

export const workshopMachinesAndFair={
  'workshop-two-machine-codes':translation,
  'workshop-agreed-call-slots':handIn,
  'workshop-less-machine-work':machineWork,
  'workshop-reviewed-suggestions':fair,
};
