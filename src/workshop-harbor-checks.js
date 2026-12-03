import {changingConditions,measurement} from './workshop-measurements.js';

const notice='波 < 目盛り2';
const draft=measurement('旅人が波の高さを知らせる札を書きました。数字と記号を含む文を、見出しの決まりとは別に掲示します。今ここで読む場合と帳面から開き直す場合を試そう。',
 [['stage','掲示を読むとき',{now:'旅人から受け取った直後',stored:'後から帳面を開いた時',layout:'別の掲示板に写し直した時'}],
  ['letters','入れる文',{exact:'旅人が書いた札を文字として入れる',strip:'記号を外してから入れる'}]],({stage,letters})=>{
   const text=letters==='exact'?notice:notice.replace('<','');
   return [['掲示板が決めている見出し','浜辺からの知らせ'],['旅人の知らせ',text],
    ['札を読んだ人が分かること',text===notice?'波が目盛り2より低いと分かった':'波と目盛り2の関係が消えた'],
    ['読んだ場所',{now:'受け取りの台',stored:'前の知らせの帳面',layout:'港の掲示板'}[stage]]];
 },[{stage:'now',letters:'strip'},{stage:'now',letters:'exact'},{stage:'stored',letters:'exact'},{stage:'layout',letters:'exact'}]);

const guide=measurement('掲示から道案内を開けます。港の係が確認した場所だけに案内したいので、本文で読めることと、行き先を確かめたことを分けて調べよう。',
 [['place','案内札に書かれた行き先',{official:'港の係が管理する案内所',other:'同じ題名を使う旅人の控え',none:'行き先が書かれていない'}],
  ['accept','行き先の確かめ方',{read:'題名が読めたので案内する',confirm:'係の控えと行き先を照合する'}]],({place,accept})=>{
   const confirmed=place==='official'&&accept==='confirm';
   const allows=confirmed||(place!=='none'&&accept==='read');
   return [['札に見える題名',place==='none'?'行き先なし':'「港の道案内」'],
    ['旅人が向かう先',allows?(confirmed?'港の案内所を開く':'係が確かめていない案内へ進む'):'行き先を開く札を出さない']];
 },[{place:'other',accept:'read'},{place:'other',accept:'confirm'},{place:'official',accept:'confirm'},{place:'none',accept:'confirm'}]);

const counts={one:1,eight:8,zero:0,nine:9,decimal:2.5,text:'4'};
const waitForSeats=measurement('窓口は一度に1人から8人まで、人数を数として預かります。申し込みの札を替え、受け付ける数と名簿を変えない札を見分けよう。',
 [['request','窓口に届いた人数',{one:'数の1',eight:'数の8',zero:'数の0',nine:'数の9',decimal:'数の2.5',text:'文字で書いた「4」'}]],({request})=>{
   const count=counts[request];
   const valid=Number.isInteger(count)&&count>=1&&count<=8;
   return [['申し込みの扱い',valid?'人数分を受け付けた':
     !Number.isInteger(count)?'整数として受け取れない':'受け付ける人数の範囲から外れた'],
    ['名簿に今回足した人数',valid?count:0]];
 },Object.keys(counts).map(request=>({request})));

const prepare=measurement('同じ字に見えても、札によって手を入れてよい場所が違います。連絡先、本人が書いた名前、封をした控えを、前後の空白を取る台に置いて比べよう。',
 [['field','受け取った札',{contact:'前後に空白がある連絡先',name:'記号を含む名前',sealed:'封をした控え'}],
  ['rule','札の扱い',{keep:'受け取ったまま使う',trim:'前後の空白を取り除く'}]],({field,rule})=>{
   const trimmed=rule==='trim';
   return [['窓口で見えたもの',{
    contact:trimmed?'連絡先の前後の空白を除いてから確かめた':'前後の空白も連絡先として扱われる',
    name:'名前の中に書いた印は残った',
    sealed:trimmed?'届いた時の控えと内容が一致しない':'届いた時の控えと一字ずつ照合できた',
   }[field]]];
 },[{field:'contact',rule:'keep'},{field:'contact',rule:'trim'},{field:'name',rule:'keep'},
    {field:'sealed',rule:'trim'},{field:'sealed',rule:'keep'}]);

export const workshopHarborChecks={
 'workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead':changingConditions([draft,guide]),
 'workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field':changingConditions([waitForSeats,prepare]),
};
