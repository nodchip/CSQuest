import {readQuantity} from './workshop-layers-of-a-tool.js';
import {readBridgeRequest} from './workshop-requests-across-a-bridge.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);

function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),
    controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),
    view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),
    pending:(i,state)=>scenes[i].pending(0,state),
  };
}

const sheets={
  plain:'{"oil":3}',spaces:'{ "oil" : 3 }',zero:'{"oil":0}',missing:'{"wicks":3}',broken:'{"oil":',
};

function relay(prompt, moves) {
  return event({
    prompt,
    controls:Object.fromEntries(moves.map(([id,label])=>[id,label])),
    start:()=>({stage:0,early:false,result:'まだ始めていない'}),
    send(state,action){
      const index=moves.findIndex(([id])=>id===action);
      const [, , result, missing]=moves[index];
      if(index!==state.stage) {
        const tooEarly=index>state.stage;
        const note=tooEarly?missing:'この仕事はもう終わった';
        return {...state,early:state.early||tooEarly,result:note,note};
      }
      return {...state,stage:index+1,result,note:result};
    },
    read:state=>[['済んだ仕事',state.stage+' / '+moves.length],['今の状態',state.result]],
    checks:{
      '手順を飛ばしたときに何が足りないか確かめる':state=>state.early,
      '最後までつなぐ':state=>state.stage===moves.length,
    },
  });
}

const roles={
  window:['知らせの窓','残りや失敗を係に伝える'], reader:['帳面を読む台','読み取りを保管係に頼む'],
  keeper:['保管係','必要なら棚から帳面を取り出すよう頼む'], shelf:['棚','帳面のしるしを渡す'],
};

const ledger=stages([
  condition(measurement('油の帳面を取り替えよう。書き方だけ変えた帳面、油が切れた日の帳面、油の欄がない帳面、破れた帳面で、読み取りの返事を見比べてね。',
    [['sheet','帳面',{plain:'油が三つ',spaces:'同じ帳面、字の間を空けた写し',zero:'油がなくなった日',missing:'芯だけを記録した日',broken:'油の欄が破れた帳面'}]],
    ({sheet})=>[['読み取った内容',readQuantity(sheets[sheet])]],Object.keys(sheets).map(sheet=>({sheet})))),
  condition(measurement('知らせの窓、帳面を読む台、保管係、棚には、それぞれ何が見えるかな。四か所をのぞいて、誰に何を渡すか見よう。',
    [['at','のぞく先',Object.fromEntries(Object.entries(roles).map(([id,[label]])=>[id,label]))]],
    ({at})=>[['ここでする仕事',roles[at][1]]],Object.keys(roles).map(at=>({at})))),
  relay('まず棚を開けようとしてみてね。油の帳面がどこにあるか分からないままでは読めない。次は窓から頼み、帳面を受け取るまで一手ずつ進めよう。',[
    ['window','窓で油の残りを頼む','油の帳面を探す仕事が始まった','窓から頼むところが最初です'],
    ['reader','読む台から保管係を呼ぶ','油の帳面を保管係に頼んだ','窓から頼むまで、何を読むか決まらない'],
    ['keeper','保管係が棚の場所を伝える','帳面がある棚を指した','どの帳面を読むか、まだ頼まれていない'],
    ['shelf','棚から帳面を出す','棚から帳面を受け取った','まだ帳面の場所が届いていない'],
    ['return','帳面を開き、窓に知らせる',readQuantity(sheets.zero),'棚から帳面が届くまでは読めない'],
  ]),
  condition(measurement('油が切れた日の帳面を使います。棚と読み取りの道具を取り替え、どれをつないでも「残り0」が窓に出るか調べよう。',
    [['part','取り替えるもの',{reader:'書き方の違いに強い読み取りの道具',storage:'同じ帳面を別の棚へ置く',bad:'油が0なら空欄扱いにする読み取りの道具'}]],
    ({part})=>[['窓に出る知らせ',part==='bad'?'記録なし':readQuantity(part==='reader'?'{ "oil" : 0 }':sheets.zero)]],
    ['reader','storage','bad'].map(part=>({part})))),
]);

const bridgeNames={north:'北の橋',south:'南の橋',west:'西の橋'};
const bridgeTags={north:7,south:8,west:9};
const askNames={width:'幅を調べる',weight:'重さの上限を調べる'};

function bridgeReply(bridge, ask='width'){
  return readBridgeRequest({method:'bridge.'+ask,params:[bridge],id:bridgeTags[bridge]});
}

function contents(reply){
  if(!reply.error)return '幅'+reply.result;
  return reply.error.code===-32602?'橋の記録がない':'頼まれた仕事を知らない';
}

const bridge=stages([
  condition(measurement('橋番へ、どの橋について何を調べてほしいか送ろう。北と南の幅を聞いたら、西の橋の幅と、幅以外のことも聞いてみてね。',
    [['bridge','橋',bridgeNames],['ask','頼む仕事',askNames]],
    ({bridge,ask})=>{
      const reply=bridgeReply(bridge,ask);
      return [['返事の札',reply.id],['返事の中身',contents(reply)]];
    },[{bridge:'north',ask:'width'},{bridge:'south',ask:'width'},{bridge:'west',ask:'width'},{ask:'weight'}])),
  relay('橋番が幅を調べるには、何を先にしておけばいいかな。伝言を送る前と、送った後で試してみよう。',[
    ['choose','北の橋を選ぶ','北の橋を選んだ','調べる橋を選ぶところから始める'],
    ['send','北の橋の名と札7を送る','橋番に北の橋の名と札7が届いた','どの橋の名を送るか決まっていない'],
    ['lookup','橋番が幅の帳面を調べる','橋番が北の橋の幅を確認した','橋番にはまだ橋の名が届いていない'],
    ['deliver','橋番が札7の返事を送り返す',contents(bridgeReply('north')),'橋番はまだ幅を調べていない'],
  ]),
  event({
    prompt:'北の橋の返事を札7で待っています。南の橋の返事が来ても待ち続け、締め切りまでに札7が届かなければどうなるか試そう。新しく待ち始めたら、失敗の返事と幅の返事も受け取ってね。',
    controls:{
      south:'南の橋の返事を届ける',timeout:'締め切りまで待つ',error:'札7で失敗の報せを届ける',
      north:'北の橋の返事を届ける',reset:'札7の返事を待ち直す',
    },
    start:()=>({status:'waiting',note:'札7を待っている'}),
    send(state,action){
      if(action==='reset')return {status:'waiting',note:'札7を待ち始めた'};
      if(state.status!=='waiting')return {...state,note:'受付は終わった。待ち直すと別の返事を試せる。'};
      if(action==='timeout')return {status:'timeout',note:'締め切りを過ぎた。幅は未確認'};
      const reply=action==='error'?readBridgeRequest({method:'bridge.width',params:['west'],id:7}):bridgeReply(action);
      if(reply.id!==7)return {status:'waiting',ignored:true,note:'南の橋の札8をよけた。札7を待っている'};
      return reply.error?{status:'error',note:'札7で失敗が届いた。橋の指定を確認してね'}:
        {status:'arrived',note:'北の橋の'+contents(reply)+'を受け取った'};
    },
    read:state=>[['札7の窓口',state.note]],
    checks:{
      '札の違う返事をよけて待つ':state=>state.ignored&&state.status==='waiting',
      '返事がないまま締め切る':state=>state.status==='timeout',
      '札7の失敗を受け取る':state=>state.status==='error',
      '札7の幅を受け取る':state=>state.status==='arrived',
    },
  }),
  condition(measurement('窓口を開ける前に、幅が届く場合、橋が見つからない場合、返事が途中で消えた場合を試そう。旅人に何を知らせるか見届けてね。',
    [['bridge','橋',{north:bridgeNames.north,west:bridgeNames.west}],['reply','返事',{arrives:'届く',lost:'途中で消える'}]],
    ({bridge,reply})=>{
      const result=bridgeReply(bridge);
      return [['窓口の案内',reply==='lost'?'幅は未確認。出発は保留。':result.error?'橋の名を確かめる':contents(result)+'を知らせる']];
    },[{bridge:'north',reply:'arrives'},{bridge:'west',reply:'arrives'},{reply:'lost'}])),
]);

export const workshopLedgerAndBridge={
  'workshop-layers-of-a-tool':ledger,
  'workshop-requests-across-a-bridge':bridge,
};
