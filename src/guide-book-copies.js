import {changingConditions,measurement} from './workshop-measurements.js';

const lenses={
 reason:'何のためにその部分を使うか',
 original:'借りる本がどんな作品か',
 passage:'どの部分をどれだけ載せるか',
 readers:'新しい本が元の本の代わりになるか',
};
const factors=measurement('工房は古い道案内の本を紹介する会を開きます。元の本の一部を載せるなら、四つの控えのうち何が判断の材料になるか一つずつ読もう。',
 [['book','机に置く控え',lenses]],({book})=>[
   ['この控えで分かること',{reason:'古い道の説明を検討する批評のため',original:'地図と、作者が書いた旅の物語がある',
     passage:'見せたい一節と、本の中心になる地図は別',readers:'多く載せると新しい本で用が済む人もいる'}[book]],
 ],Object.keys(lenses).map(book=>({book})));

const quote=measurement('紹介の冊子に、道の説明をたしかめる一節を入れる場合と、地図と本文のほとんどを入れる場合を比べよう。',
 [['plan','冊子に入れるもの',{small:'批評で取り上げた説明の一節',large:'本にある地図と道順のほとんど'}],
  ['guest','冊子を受け取った人',{review:'批評で何を比べたか知りたい人',travel:'もとの道順を全部知りたい人'}]],({plan,guest})=>[
  ['読んだ人ができたこと',guest==='review'?'批評で見た文を確かめられた':plan==='small'?
    '一節からは全体の道順が分からない':'新しい冊子でもとの本の道順をほとんど読める'],
  ['別に確かめること','使う理由、借りる作品、載せた部分、もとの本への影響を一緒に見る'],
 ],[{plan:'small',guest:'review'},{plan:'small',guest:'travel'},{plan:'large',guest:'travel'}]);

const judgment=measurement('工房の審査の控えに、作り手が覚えていた指示の名前を、新しい道具の一部に使った例がありました。控えに書かれた前提と、実際に判断したことを読み分けよう。',
 [['reading','控えから読み取る内容',{case:'この一例で、借りた目的と範囲を調べた',general:'どの道具の指示でも自由に写せると決めた'}]],({reading})=>[
  ['控えから分かる範囲',reading==='case'?'保護されると仮に置いて、この使い方を調べたと読める':'どの指示も自由に写せるとは書かれていない'],
 ],[{reading:'general'},{reading:'case'}]);

const handoff=measurement('旅人が手に入れた紙の本を、別の人に渡したいそうです。手元の一冊を渡す場合と、新しく書き写して渡す場合で、本が何冊になるか調べよう。',
 [['method','本を渡す方法',{give:'今持っている本をそのまま渡す',copy:'本を一冊写して、写しだけ渡す'}]],({method})=>{
   const copies=method==='give'?1:2;
   return [['渡し終えた後にある本',copies+'冊'],['新しい写しを作ったか',copies===1?'元の一冊が持つ人を変えた':'元の本はそのまま、写しが一冊増えた']];
 },[{method:'give'},{method:'copy'}]);

const song=measurement('歌をとどめた石を渡す相談がありました。石をそのまま渡す方法と、相手の石に歌を写して手元の歌を消す方法を、何を作ったかで比べよう。',
 [['method','歌を届ける方法',{give:'歌の入った石をそのまま手渡す',copy:'相手の石に写し、手元の石から歌を消す'}]],({method})=>{
   const events=method==='give'?['最初の石を手渡し']:['相手の石に歌を写す','手元の石から歌を消す'];
   return [['行った仕事',events.join('。')],['歌が残った石','1個'],
     ['新しく歌の写しを作ったか',method==='copy'?'最後の数が同じでも、相手の石に写しを作った':'新しい写しは作らなかった']];
 },[{method:'give'},{method:'copy'}]);

const compare=measurement('別の町に、歌を入れた石を譲った控えと、道具の指示を使い続ける約束を渡した控えがありました。何を渡し、それぞれの書面で何を確かめたか比べよう。',
 [['record','二つの町の控え',{song:'歌を相手の石に写した記録',tools:'道具の指示を使う約束を譲った記録'}]],({record})=>[
  ['受け取ったもの',record==='song'?'別の石にできた歌の写し':'条件を確認して譲る、道具を使い続ける約束'],
  ['もう一方に同じ判断を使えるか','どちらの町の約束か、作品と渡し方が何かを確かめる'],
 ],[{record:'song'},{record:'tools'}]);

const explain=measurement('冊子を渡す前に、読者に元の本を伝え、作者の許しと使った部分を確かめましょう。作者の名前だけ書く場合と、理由や使い方まで控える場合を比べよう。',
 [['record','冊子に添える記録',{name:'作者の名前と本の題名',bound:'作者と題名、使った部分と理由、許しや条件を調べた控え'}]],({record})=>[
  ['読者から分かること',record==='name'?'どの本から借りたか分かる':'どの部分を何のために載せたか分かる'],
  ['案内所で確かめられること',record==='bound'?'許しや利用の条件をどう確認したかを読める':'出典だけでは使う条件を満たしたか分からない'],
 ],[{record:'name'},{record:'bound'}]);

export const guideBookCopies={
 'guide-reading-permissions':changingConditions([factors,quote,judgment,handoff,song,compare,explain]),
};
