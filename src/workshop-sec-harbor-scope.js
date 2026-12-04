import { changingConditions, measurement } from './workshop-measurements.js';

const inbox=[
 ['案内','aaaaaaaaaaaaaaaaa\n'],['照会','bbbbbbbbbb\n'],['案内','cccccccccccc\n'],
];
const boundary=measurement('工房の机に、工房が持つ二つの道具を置きました。届く知らせを記録するとき、どこまで含めてよいか確かめよう。',
 [['range','控えに含めるもの',{owned:'自分たちの二つの道具の間を通る知らせ',desk:'窓口で旅人へ出した手紙も含める',order:'工房の到着順、種類、長さだけ'}]],
 ({range})=>[['工房が取る控え',{owned:'工房の道具だけが今回の対象',desk:'旅人の手紙は対象外。工房の試しだけ',order:'本文を残さず、試した知らせの順、種類、長さを記す'}[range]]],
 [{range:'owned'},{range:'desk'},{range:'order'}]);
function exchangeNotices(keep){
 return {
  caption:'この端末でも工房の二つの道具を用意し、届く知らせを確かめられます。',
  render(document){
   const box=document.createElement('div'),button=document.createElement('button'),result=document.createElement('p');
   button.type='button';
   button.textContent='この端末で工房の知らせを受け取る';
   result.setAttribute('role','status');
   button.onclick=()=>{
    button.disabled=true;
    const channel=new document.defaultView.MessageChannel(),received=[];
    let arrivals=0;
    channel.port1.onmessage=({data:[type,body]})=>{
     arrivals++;
     if(keep==='all'||type===(keep==='notice'?'案内':'照会')){
      received.push(arrivals+'番 '+type+' 長さ'+new TextEncoder().encode(body).byteLength);
     }
     if(arrivals===inbox.length){
      channel.port1.close();
      channel.port2.close();
      result.textContent=received.join('、')+'が届きました。';
      button.disabled=false;
     }
    };
    inbox.forEach(message=>channel.port2.postMessage(message));
   };
   box.append(button,result);
   return box;
  },
 };
}
const observeNotices=measurement('工房の二つの道具だけで三通をやりとりします。種類を指定してから、届いた順と長さを数えよう。',
 [['keep','控えに並べる知らせ',{all:'三通すべて',notice:'案内だけ',check:'照会だけ'}]],
 ({keep})=>inbox.map(([type,body],i)=>({i:i+1,type,size:new TextEncoder().encode(body).byteLength}))
  .filter(({type})=>keep==='all'||type===(keep==='notice'?'案内':'照会'))
  .map(({i,type,size})=>['到着順'+i,type+'、長さ'+size]),
 [{keep:'all'},{keep:'notice'},{keep:'check'}],({keep})=>exchangeNotices(keep));

const records={device:['持ち歩く板の、朝に取った許可済みの写し','朝に板に残っていた一部の知らせ'],
 archive:['預かり棚の、昼に取った別の写し','昼に棚へ届いていた控え。板の時刻とそろっていない'],
 locked:['開く許しのない、封の付いた控え','開かずに保管し、確認の範囲に含めない']};
const chooseCopies=measurement('旅人の板と、別の場所にある控えの棚を預かりました。写しを取った時刻と、開く許しを照らし合わせよう。',
 [['record','預かった資料',Object.fromEntries(Object.entries(records).map(([key,[label]])=>[key,label]))]],
 ({record})=>[['この資料から分かること',records[record][1]]],Object.keys(records).map(record=>({record})));
const compareCopies=measurement('朝の板には「出発」が残り、昼の棚には「到着」があります。片方だけを読む時と、二つとも読む時で、どこまで確かめられるか見よう。',
 [['source','許された控え',{first:'朝の板だけ',second:'昼の棚だけ',both:'朝の板と昼の棚'}]],
 ({source})=>[['読むことができた知らせ',{first:'朝の板に出発',second:'昼の棚に到着',both:'朝の板に出発、昼の棚に到着'}[source]],
  ['書かれていない知らせ','この控えで見えない知らせが、当時なかったとは言えない']],
 [{source:'first'},{source:'second'},{source:'both'}]);

const kept=[
 {id:1,time:'鐘のあと4分',text:'門を開く'},
 {id:2,time:'鐘のあと5分',text:'客を受け付ける'},
 {id:3,time:'鐘のあと6分',text:'門を閉じる'},
];
const ledger=measurement('港の帳面には番号1と3がありました。監督係の写しも借り、抜けている番号と、別に残る受付の控えを探そう。',
 [['which','開く帳面',{port:'港の帳面だけ',paired:'港と、別の窓口の控え',protected:'港と、監督係が保管した写し'}]],
 ({which})=>{
  const present=kept.filter(item=>item.id!==2);
  const holes=present.slice(1).flatMap((item,i)=>Array.from({length:item.id-present[i].id-1},(_,index)=>present[i].id+index+1));
  return [['港にある番号',present.map(item=>item.id).join('、')],['ない番号',holes.join('、')],
   ['別の控え',{port:'未確認',paired:'間の受付が一件ある。時計のずれは未確認',protected:'三件ともある。港の写しは三件を控えた記録と一致しない'}[which]]];
 },[{which:'port'},{which:'paired'},{which:'protected'}]);
const checks=measurement('番号の抜けと、二つの時計のずれを見張ります。監督係が保っていた控えと時刻を、どんな時に調べるか試そう。',
 [['alarm','番人が受けた知らせ',{gap:'途中の番号が一つ届かない',stop:'鐘が鳴っても控えが一枚も届かない',clock:'別の窓口とは同時刻と思ったが、時刻が違う'}]],
 ({alarm})=>[['番人が確かめること',{gap:'別に保った写しと照合して、ない番号を記す',stop:'受け取りが止まったと連絡し、最後に届いた控えを保全する',
  clock:'時計のずれを調べ、同じ出来事という根拠を別に見る'}[alarm]]],
 [{alarm:'gap'},{alarm:'stop'},{alarm:'clock'}]);

export const secHarborScope={
 'workshop-record-the-length-and-order-of-owned-loopback-ferry-messages':changingConditions([boundary,observeNotices]),
 'workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original':changingConditions([chooseCopies,compareCopies]),
 'workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records':changingConditions([ledger,checks]),
};
