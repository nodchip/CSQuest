import {changingConditions, measurement} from './workshop-measurements.js';

const gates = {
 closed: ['職人組合だけが図を読める', 12, 1],
 funded: ['町が制作を先に支え、図を公開する', 12, 5],
 shared: ['制作費は職人が負い、図を公開する', 0, 5],
};
const support = measurement('堤を開ける道具を作った職人が、材料費に12枚使いました。図を読める工房は全部で5軒。約束を替え、誰が代金を払い、何軒が図を読めるか調べよう。',
 [['policy', '町が選ぶ約束', Object.fromEntries(Object.entries(gates).map(([key,[label]])=>[key,label]))]],
 ({policy})=>[['職人が受け取る銅貨',gates[policy][1]],['図を読める工房',gates[policy][2]+'軒'],
  ['町の共同の財布から出る費用',policy==='funded'?12:0]],Object.keys(gates).map(policy=>({policy})));

const sheets = {
 charter: ['町の大きな決まり', '何のために一定の期間だけ決まりを置けるか'],
 art: ['絵と文の取り決め', '絵や文の写しを配れる人と、別に認められる使い方'],
 gear: ['職人の新しい道具の取り決め', '届け出に必要な説明、比べる古い道具と認める範囲'],
};
const authority = measurement('町の決まりには、大きな目的を記した紙と、個々の願いを扱う紙があるよ。新しい道具と手引きの絵を隣町へ渡す前に、この町で何を読めるか調べよう。',
 [['sheet','机に広げる紙',Object.fromEntries(Object.entries(sheets).map(([key,[label]])=>[key,label]))]],
 ({sheet})=>[['この紙から読めること',sheets[sheet][1]],
  ['別に確かめること',sheet==='charter'?'何が認められるかは個別の取り決めを読まないと分からない':'隣町でもこの取り決めを使うかは別に調べる']],
 Object.keys(sheets).map(sheet=>({sheet})));

const towns = {
 river: ['川辺の町','作者の名を残し、学校の手習いで一部を写してよい'],
 hill: ['峠の町','作者の名を残し、手習いに配る前にも窓口で許可を確かめる'],
};
const local = measurement('同じ地図の絵を二つの町の手習いに持って行きます。作った人の名の扱いと、写して配る手順を、それぞれの町の控えで確かめよう。',
 [['town','控えを読む町',Object.fromEntries(Object.entries(towns).map(([key,[label]])=>[key,label]))]],
 ({town})=>[['手習いで絵を使うとき',towns[town][1]]],[{town:'river'},{town:'hill'}]);

const designs = {
 label: ['古い戸に違う名前を付けた', '古い戸と動きが同じ。名前の違いしか確かめられない'],
 draft: ['戸の留め具を替えたが、組み立て方を書いていない', '古い戸と比べられるが、別の職人が作れる説明がない'],
 drawn: ['新しい留め具の動きと組み立て方を絵にした', '説明と比べる箇所がそろった。古い道具と比べて独自の工夫か調べられる'],
};
const evidence = measurement('戸を早く閉める新しい工夫があるという。職人の書いた紙を開き、何が同じか、別の人が同じ戸を作れるだけの説明があるか調べよう。',
 [['design','職人から届いた紙',Object.fromEntries(Object.entries(designs).map(([key,[label]])=>[key,label]))]],
 ({design})=>[['調べられたこと',designs[design][1]]],Object.keys(designs).map(design=>({design})));

const filings = {
 idea: ['当番を置いて品物と代金を照らし合わせる', '帳面を合わせる決まりが書かれている'],
 ordinary: ['同じ決まりを町の計算机で行うと追記した', '机の動きの工夫は示していない'],
 mechanism: ['札の二重読みを防ぐ留め具とその動きを描いた', '留め具が何を変えたかを詳しく調べられる。認める条件はまだすべて調べていない'],
};
const application = measurement('交換の代金を預かる机の願い書が届きました。仕事の決め方と、道具のどこを変えたかは別の話です。三枚の願い書でどこまで言えるか比べましょう。',
 [['filing','読み比べる願い書',Object.fromEntries(Object.entries(filings).map(([key,[label]])=>[key,label]))]],
 ({filing})=>[['願い書で読み取れること',filings[filing][1]]],Object.keys(filings).map(filing=>({filing})));

const access = measurement('戸を改良したい工房が4軒あり、そのうち2軒は使うための料金を払えます。手に入る図と許しの範囲を変え、何軒が改良を始められるか比べよう。',
 [['scope','図の使い方',{secret:'図を見せず、作った工房だけが使う',paid:'図は公開し、使うには料金が要る',open:'図と使う許しを、四つの工房に渡す'}]],
 ({scope})=>[['図を読める工房',{secret:0,paid:4,open:4}[scope]+'軒'],
  ['すぐに改良を始められる工房',{secret:0,paid:2,open:4}[scope]+'軒'],
  ['料金を受け取る先',scope==='paid'?'図を出した工房':'利用料の取り決めはない']],
 [{scope:'secret'},{scope:'paid'},{scope:'open'}]);

export const inventionPolicyExperiments = {
 'guide-invention-policy': changingConditions([support,authority,local,evidence,application,access]),
};
