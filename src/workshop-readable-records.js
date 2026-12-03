import {dateFormatter,numberFormatter,fixture,currency} from './workshop-readable-structure-and-formats.js';
import {moreSpecific} from './workshop-names-and-roles.js';
import {encoder,segmenter,decode} from './workshop-letters-in-shared-records.js';
import {deliveryLanguageReplay} from './delivery-language.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=ok=>ok?'はい':'いいえ';
const condition=scene=>changingConditions([scene]);
function mixed(scenes){
  return {
    prompts:scenes.map(s=>s.prompts[0]),start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(s,a,i)=>scenes[i].apply(s,a,0),view:(s,i)=>scenes[i].view(s,0),
    complete:(i,s)=>scenes[i].complete(0,s),pending:(i,s)=>scenes[i].pending(0,s),
  };
}
const guides={river:'川の村の手引き',hill:'丘の村の手引き'};
const guide=['guide','開く手引き',guides];
const instructions=changingConditions([
  measurement('手引きは村ごとの言葉で読めます。道具は「灯せ」という合図で動きます。合図まで別の言い方に替えた場合と、手引きだけを替えた場合を試そう。',
    [guide,['rule','仕掛けに渡す合図',{normal:'灯せ',changed:'灯りをつけて'}]],({guide,rule})=>{
      const verb=rule==='normal'?'灯せ':'灯りをつけて';
      const text=guide==='river'?'灯りをつけるには合図を送る':'明かりをともす時は合図を出す';
      return [['手引きの説明',text],['仕掛けの返事',verb==='灯せ'?'点灯した':'合図の言葉が違う']];
    },[{guide:'river',rule:'normal'},{guide:'river',rule:'changed'},{guide:'hill',rule:'normal'}]),
  measurement('川と丘の手引きでは月草の包み方の説明が少し違います。どちらも同じ札を道具へ渡し、同じ品を包むか見てね。',
    [guide],({guide})=>{
      const page={river:'月草を取って包む',hill:'月草を包みの中へ入れる'}[guide];
      const actions=deliveryLanguageReplay('steps',['take','pack']);
      return [['手引きの説明',page],['配達の結果',actions.includes('pack')?'月草を包んだ':'包まなかった']];
    },[{guide:'river'},{guide:'hill'}]),
  measurement('配達の手順を開く札を用意します。形だけの札、「次へ」と伝える札、することまで伝える札で、文字を読んだ人に何が届くか比べよう。',
    [['label','名前の付け方',{icon:'形だけで示す',generic:'次へと伝える',full:'開くものまで伝える'}]],({label})=>{
      const name={icon:'なし',generic:'次へ',full:'配達の手順を開く'}[label];
      return [['札を使うと','配達の手順が開く'],['伝わる名前',name]];
    },[{label:'icon'},{label:'generic'},{label:'full'}]),
  measurement('配達の行き先が決まっていない札を渡します。赤くするだけで止める場合と、決めていないものを言葉で知らせる場合を比べよう。',
    [['notice','間違いの知らせ方',{color:'色で知らせる',text:'色と言葉で知らせる'}]],({notice})=>{
      const message=notice==='text'?'行き先を選んでから届ける':'';
      return [['配達','止まった'],['伝えた言葉',message||'なし'],['次に直す場所',message?'行き先':'伝わらない']];
    },[{notice:'color'},{notice:'text'}]),
]);
const steps=['品を選ぶ','品を包む','村へ渡す'];
const structure=mixed([
  condition(measurement('「暗いときは灯りをつけ、外に出たら道を確かめる」という指示です。見た目の空きだけで示す場合と、どこまでが条件の内側か書く場合を比べよう。',
    [['view','まとめ方',{spacing:'字下げだけにする',sections:'条件と仕事を分けて書く'}]],({view})=>{
      const tasks=[{name:'灯りをつける',inside:true},{name:'道を確かめる',inside:false}];
      return [['条件の内側',view==='sections'?tasks.find(t=>t.inside).name:'札からは分からない'],
        ['条件の外側',view==='sections'?tasks.find(t=>!t.inside).name:'札からは分からない']];
    },[{view:'spacing'},{view:'sections'}])),
  condition(measurement('使う日付と数は一緒です。月を先に書く帳面と日を先に書く帳面に表示し、日付と小数点の置き方を比べよう。',
    [['locale','帳面の書き方',{month:'月を先に書く帳面',day:'日を先に書く帳面'}]],({locale})=>[
      ['日付',dateFormatter(locale==='month'?'en-US':'en-GB').format(fixture)],
      ['数',numberFormatter(locale==='month'?'en-US':'de-DE').format(1234.5)],
    ],[{locale:'month'},{locale:'day'}])),
  playEvents([{
    prompt:'配達の手引きを一枚ずつ読みます。次へ進んだ後、前の手順を見直し、もう一度続きを読もう。',
    controls:{advance:'次の手順を開く',back:'前の手順を開く'},
    start:()=>({index:0,back:false}),
    send(s,a){
      const index=Math.min(2,Math.max(0,s.index+(a==='advance'?1:-1)));
      return {index,back:s.back||index<s.index,note:'手引きを開いた。'};
    },
    read:s=>[['今の手順',steps[s.index]]],
    checks:{'包む手順を開く':s=>s.index===1,'前の手順を見直す':s=>s.index===0&&s.back,
      '見直した後に最後の手順まで開く':s=>s.index===2&&s.back},
  }]),
  condition(measurement('同じ数を、通貨の名と一緒に帳面へ書きます。通貨を替えると小数の桁が変わります。別の価値へ計算し直したかも確かめよう。',
    [['unit','帳面に添える通貨名',{dollar:'ドルの帳面',yen:'円の帳面'}]],({unit})=>{
      const name=unit==='dollar'?'USD':'JPY';
      return [['書き出した数',currency(unit==='dollar'?'en-US':'ja-JP',name)],['使った通貨名',name],['換算した','いいえ']];
    },[{unit:'dollar'},{unit:'yen'}])),
]);
const roleNames={primary:'更新元',replica:'写しを持つ係'};
const cards={update:'master',copy:'slave'};
const records=changingConditions([
  measurement('古い台帳の「初めの札」と「次の札」を読み、どちらの係が台帳を更新するか、どちらが写しを受け取るか確かめよう。',
    [['card','古い控え',{update:'初めの札',copy:'次の札'}]],({card})=>{
      const key=moreSpecific(cards[card]);
      return [['古い控えから読んだ仕事',key==='primary'?'台帳を更新する':'写しを受け取る']];
    },[{card:'update'},{card:'copy'}]),
  measurement('台帳を写す仕事と、道具に指示する仕事があります。今使う札を切り替え、相手に役割が分かる名前が出るか調べよう。',
    [['job','使う場面',{ledger:'台帳を写す',device:'道具に指示する'}]],({job})=>[
      ['二枚の札',(job==='ledger'?Object.values(roleNames):['指示する係','指示を受ける道具']).join('、')],
    ],[{job:'ledger'},{job:'device'}]),
  measurement('古い控えを読んで、同じ役割を今使う札の名前で書き直します。二枚とも読み、書き出した名前を確認しよう。',
    [['card','古い控え',{update:'初めの札',copy:'次の札'}]],({card})=>[
      ['新しく書いた名前',roleNames[moreSpecific(cards[card])]],
    ],[{card:'update'},{card:'copy'}]),
  measurement('印の意味が分からない控えが届きました。古い約束で読める控えと入れ替え、係に仕事を割り当てられるか試そう。',
    [['card','読んだ控え',{unknown:'知らない印の控え',known:'読める古い控え'}]],({card})=>{
      const name=roleNames[moreSpecific(card==='known'?cards.update:'unknown')];
      return [['使える記録',yes(!!name)],['係の役割',name??'決められない']];
    },[{card:'unknown'},{card:'known'}]),
]);
const letterCount=text=>[...segmenter.segment(text)].length;
const letters=changingConditions([
  measurement('「灯」と「eにアクセントの印を重ねた札」を数えます。保管に使う印、書いた印、見た目のまとまりの三つを比べよう。',
    [['card','名前の札',{lamp:'灯の札',accent:'eに印を重ねた札'}]],({card})=>{
      const text=card==='lamp'?'灯':'e\u0301';
      return [['保管に使う印',encoder.encode(text).length],['書いた印の数',[...text].length],['見た目のまとまり',letterCount(text)]];
    },[{card:'lamp'},{card:'accent'}]),
  measurement('名前を保管用の印へ写し、もう一度名前として読みます。二つの名前を試したあと、途中の並びが壊れた控えも読んでね。',
    [['card','読み直す控え',{regular:'灯花',foreign:'café',broken:'印の並びが壊れた控え'}]],({card})=>{
      const bytes=card==='broken'?Uint8Array.of(0xc3,0x28):encoder.encode(card==='regular'?'灯花':'café');
      const text=decode(bytes);
      return [['読み直した名前',text==='UTF-8として読めない'?'読めない並び':text]];
    },[{card:'regular'},{card:'foreign'},{card:'broken'}]),
  measurement('同じように見える二つの名前があります。そのまま突き合わせる場合と、アクセント付きの名前を共通の形へそろえる場合を試そう。',
    [['mode','名前の照合',{raw:'書かれたまま比べる',normalize:'書き方をそろえて比べる'}]],({mode})=>{
      const names=['café','cafe\u0301'].map(name=>mode==='normalize'?name.normalize('NFC'):name);
      return [['名前がそろう',yes(names[0]===names[1])]];
    },[{mode:'raw'},{mode:'normalize'}]),
  measurement('見た目のまとまりが一つまで入る欄を作ります。保管用の印を数える場合と、見た目で数える場合とで、「灯」の札が入るか確かめよう。',
    [['unit','欄の制限を数えるもの',{stored:'保管の印',visible:'見た目のまとまり'}]],({unit})=>{
      const count=unit==='stored'?encoder.encode('灯').length:letterCount('灯');
      return [['数えた結果',count],['一つまでの欄に入る',yes(count<=1)]];
    },[{unit:'stored'},{unit:'visible'}]),
]);
export const workshopReadableRecords={
  'workshop-languages-and-reading-tools':instructions,
  'workshop-readable-structure-and-formats':structure,
  'workshop-names-and-roles':records,
  'workshop-letters-in-shared-records':letters,
};
