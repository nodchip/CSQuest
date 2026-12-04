import {changingConditions, measurement} from './workshop-measurements.js';

const delivery = measurement('峠の絵地図を写して、川辺の旅人にも渡したいそうです。手元にある約束で何ができるか、絵を開く時と渡す時で比べよう。',
 [['permit','作者から届いた札',{read:'文庫で絵を読める',copy:'作者の名を添え、川辺の窓口で写しを渡せる'}],
  ['action','窓口ですること',{open:'机で絵を開く',send:'川辺の旅人へ写しを渡す'}]],
 ({permit,action})=>[['窓口で確かめたこと',action==='open'?'机で絵を開ける':permit==='copy'?'名を添えて川辺で渡せる':'写しを川辺へ渡す許しは読めない'],
  ['まだ確認すること','地域の決まりで認められる扱いと、絵を使う人の希望']],
 [{permit:'read',action:'open'},{permit:'read',action:'send'},{permit:'copy',action:'send'}]);

const shelves = {
 visitor: ['よその土地で作った絵をどんな決まりで守るか','一緒に取り決めを結んだ土地の作者を、同じ土地の作者とどう扱うか'],
 trade: ['商いのために国々がそろえる決まり','どの範囲を守り、困った時に申し立てられる手段を用意するか'],
 distance: ['絵の写しを離れた土地へ届ける取り決め','離れた見る人が好きな時に絵を開けるようにする権利'],
 desk: ['町の窓口で受け付ける書類','この町で実際に使う窓口と、例外・異議の扱い'],
};
const roles = measurement('たくさんの土地が同じ約束に署名していても、どの紙を開くかで答えが違います。案内所で受けた四つの相談を、参照する紙に分けよう。',
 [['shelf','窓口で開く紙',Object.fromEntries(Object.entries(shelves).map(([key,[label]])=>[key,label]))]],
 ({shelf})=>[['その紙の答え',shelves[shelf][1]]],Object.keys(shelves).map(shelf=>({shelf})));

const reaction = measurement('港で配られた絵について、作者から知らせが届き、その後で配った人が異議を届けました。受付の控えを順に開いて、決まったことを確かめよう。',
 [['record','受け付けの控え',{first:'作者から届いた申し立て',reply:'配った人から届いた異議',leave:'別の町の、窓口に関する決まり'}]],
 ({record})=>[['今の窓口の扱い',{first:'要件を確かめ、写しを置いた場所と受け付けた時刻を控える',
  reply:'異議を申し立てたことを知らせて、見直しの手順を確認する',
  leave:'港と同じ手順があるとは限らないので、その町の窓口と規則を調べる'}[record]],
  ['控えだけで分からないこと','絵を配ることが認められるかどうか']],
 [{record:'first'},{record:'reply'},{record:'leave'}]);

const stamp = measurement('広場にある絵の写しは、銅貨の有無だけでは見分けられません。受け取れる札を三つ調べ、作者の許しと、売り手が付けた印を比べよう。',
 [['copy','調べる写し',{gift:'銅貨はいらない。作者が配ることを許した絵',quiet:'銅貨はいらない。作者の許しを確かめていない絵',fake:'銅貨を受け取る。作者が付けていない本物の印がある絵'}]],
 ({copy})=>[['札から読み取れたこと',{gift:'無償で配ってよいと作者の許しを読める',
  quiet:'値段は分かった。配る許しがあるかは調べる余地がある',
  fake:'代金を取っていても、その印では出どころを信じられない'}[copy]]],
 [{copy:'gift'},{copy:'quiet'},{copy:'fake'}]);

const reports = {
 port: ['港の掲示を見に来た48回','掲示を開いた回数。写した数や購入した数は数えていない'],
 hill: ['峠の鑑定の申し出12件','窓口に来た申し出の件数。町全体の数は分からない'],
 river: ['川辺で作者の許しが読める店6軒','正規に入手できる店。無断の写しの数は分からない'],
};
const counts = measurement('三つの土地から数字が届きました。同じ数字に見えても数えたものが違います。何を数えたか確かめ、まとめていいか判断しましょう。',
 [['report','窓口で開く調査の控え',Object.fromEntries(Object.entries(reports).map(([key,[label]])=>[key,label]))]],
 ({report})=>[['数えたものと限界',reports[report][1]],['土地を比べる条件','同じ期間と定義で、同じ対象を調べた記録が要る']],
 Object.keys(reports).map(report=>({report})));

const response = measurement('工房で開ける絵が八枚あり、配ってよいと確かめた絵が五枚、許しを調べ直す絵が三枚あります。掲示をどう変えると、旅人はどの絵を開けるかな？',
 [['policy','窓口で決めること',{all:'八枚を一度に引っ込める',linked:'五枚は開けるまま、三枚は確認と異議の窓口を案内する',wait:'八枚を置いたまま。許しを示す札は掲げず、知らせを待つ'}]],
 ({policy})=>[['許しを確認した絵で、今も開けるもの',policy==='all'?'0枚':'5枚'],
  ['許しを確かめ直す絵で、開けるもの',policy==='wait'?'3枚':'0枚'],
  ['事情を届け直せる手順',policy==='linked'?'三枚について置いた人も知らせを送れる':'見直し方を案内していない']],
 [{policy:'all'},{policy:'linked'},{policy:'wait'}]);

export const crossBorderRightsExperiments = {
 'guide-cross-border-rights': changingConditions([delivery,roles,reaction,stamp,counts,response]),
};
