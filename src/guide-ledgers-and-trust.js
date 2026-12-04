import {changingConditions,measurement} from './workshop-measurements.js';

const request=measurement('窓口の係は自分が担当する帳面を仕事で読めます。担当の帳面と別の帳面、仕事の頼みと私用の頼みを取り替えて、窓口で何を分けて確かめるか試そう。',
 [['ledger','読もうとした帳面',{assigned:'窓口の係の担当の帳面',outside:'別の係にだけ預けた帳面'}],
  ['reason','控えを使いたいわけ',{work:'荷を渡す仕事',private:'知り合いから個人的に頼まれた'}]],({ledger,reason})=>[
   ['この係が読む範囲',ledger==='assigned'?'担当する帳面の内側':'担当ではないので窓口は渡さない'],
   ['目的の確認',reason==='work'?'荷を渡すための依頼':'担当の帳面でも、私用で使ってよい約束はない']
 ],[{ledger:'assigned',reason:'work'},{ledger:'assigned',reason:'private'},{ledger:'outside',reason:'work'}]);

const privacy=measurement('担当の帳面が、荷を渡す仕事以外に使われたという相談が来ました。読める係だったかだけ調べる場合と、使ったわけや本人への影響も調べる場合を比べよう。',
 [['plan','相談を受けた時の調べ方',{badge:'窓口で読む許しがあったかだけ見る',
  review:'読む範囲に加え、何のために使ったか、本人への影響、町の約束を調べる'}]],({plan})=>[
   ['町の係に分かったこと',plan==='badge'?'その係は帳面を読めた':'許しのある帳面でも、仕事と違う用途だったと分かった'],
   ['次に確認すること',plan==='badge'?'仕事の外に渡ったか、まだ調べていない':'相談した人に確認した結果と窓口を知らせる'],
 ],[{plan:'badge'},{plan:'review'}]);

const statutes=measurement('二つの町は帳面について違う約束を使います。一つは、係に渡されていた帳面の範囲を見ます。もう一つは、読むつもり、許しの有無、それを知っていたかを確かめます。',
 [['rule','開いた取り決め',{limit:'どの帳面まで開けるか見る町',intent:'読むつもりと許しの有無を調べる町'}],
  ['report','窓口に届いた控え',{limit:'誰がどの帳面を読める役か',intent:'何を開こうとし、許しがないと知っていたか'}]],({rule,report})=>[
  ['この資料で判断できる範囲',rule===report?'この町の約束で必要な事情の一部が分かった':'この資料だけでは、この町で確かめる条件が足りない'],
 ],[{rule:'limit',report:'limit'},{rule:'intent',report:'limit'},{rule:'intent',report:'intent'}]);

const authorized=measurement('工房の見本を点検してほしいと頼まれました。見本の机に関わる仕事と、旅人の帳面を調べたいという別の頼みを、許された範囲と照らし合わせよう。',
 [['scope','申し出があった仕事',{trial:'公開できる見本だけを確認する',private:'保管している旅人の帳面まで調べる'}],
  ['signal','手元にある書き付け',{owner:'見本の机だけと書いた工房の許可',courts:'町が点検報告を扱う時の方針'}]],({scope,signal})=>{
   const approved=scope==='trial'&&signal==='owner';
   return [['今できること',approved?'許された見本の確認だけを行う':'今回の確認の範囲について、工房からの許可を確かめる'],
    ['心配なことを見つけたら','頼まれた窓口へ状況を伝える']];
 },[{scope:'trial',signal:'owner'},{scope:'private',signal:'owner'},{scope:'trial',signal:'courts'}]);

const proposal=measurement('帳面を開ける証しを、合言葉から受け渡しの札にも広げたいそうです。仕事を頼まれた係まで止めないために、決まりにどの条件を入れるか考えよう。',
 [['rule','次の取り決めの案',{tool:'合言葉と印を使う人の扱いだけ決める',
  scope:'証しの種類に加え、誰がどの仕事で許されているかも確かめる'}],
  ['person','扱う仕事',{clerk:'許しを受けている当番の仕事',other:'工房が頼んでいない帳面の扱い'}]],({rule,person})=>[
   ['案が示す扱い',rule==='tool'?'証しは分かるが、誰のどの仕事まで許されるかが決まらない':
    person==='clerk'?'頼まれた範囲を確認して当番が仕事を続けられる':'頼まれていない帳面は渡さない'],
 ],[{rule:'tool',person:'clerk'},{rule:'scope',person:'clerk'},{rule:'scope',person:'other'}]);

const release=measurement('町の集会に、今の決まりと新しい案と、ある相談の記録が集まりました。どれが今効く約束で、どれがこれから決める案か、住民に伝える札をそろえよう。',
 [['record','掲げる札',{both:'今の約束と新しい案を一つの決まりとして伝える',
  separate:'今の約束、相談で分かったこと、これからの案を分ける'}]],({record})=>[
   ['住民が確かめられること',record==='separate'?'今守ることと、意見を伝えられる案を読める':'いつ決まったか、今の約束と案のどちらか分からない'],
 ],[{record:'both'},{record:'separate'}]);

export const guideLedgersAndTrust={
 'guide-access-law':changingConditions([request,privacy,statutes,authorized,proposal,release]),
};
