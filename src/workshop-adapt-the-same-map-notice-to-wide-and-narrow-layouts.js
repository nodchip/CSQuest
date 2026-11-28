function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const responsiveMapAcrossPlatforms={
 observe:step(["必要な内容と読み順を保ち、幅に応じて並べ方を変え、キーボードや拡大で確認する","広い版を縮小し、文字が小さくなっても紙面に収まることを優先する","狭い画面では省略し、閉鎖の理由と迂回先は広場の端末だけで表示"],0,["配置の違いと、同じ目的のために必要な情報・操作を分けます。狭い場合は折り返しや順序を確かめます。","収まっても文字や押す範囲が小さすぎる場合があります。","同じ目的に必要な用件を届けます。"],{caption:"同じ案内を表示する二つの幅",columns:["条件","配置","読み始める情報"],rows:[["狭い画面","案内の文を上、補助地図を下","閉じている門と迂回先"],["広い画面","案内と補助地図を横に並べる","同じ説明と操作への入口"],["どちらも","読める順序と操作名は変えない","時計や画面幅以外の機能差も確認"]]}),
 review:step(["地図を表示できない端末には、ページを開かせなくてよい","機能と入力が違う場合を試し、文の案内が同じ用件を伝えるかを確認する","画面幅だけ確認し、一度見えればすべての入力が使えるとする"],1,["図を補助する情報が伝わる場合は、文でも案内を届けます。","複数の環境で同じ主要な用件が達成できるかが確認点です。画面幅、入力、機能の有無は別々に試します。","幅を変える試験は入力の試験とは異なります。"],{caption:"二つの案内の検証",columns:["条件","試すこと"],rows:[["横幅と拡大","案内が読めて、不要な横スクロールなしで操作できる"],["入力","マウス、キーボードで意味と順序が伝わる"],["機能がない端末","地図の図を出せない場合も、迂回先の文章で進める"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawResponsiveGateLayout(container,plot){
 drawNoticeLogicTable(container,plot);
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const legend=document.createElement('figcaption');
 legend.textContent='同じ用件を持つ二つの領域。幅を変えて並び方を確かめます。';
 const example=document.createElement('div');
 example.dataset.layoutSample='gate';
 Object.assign(example.style,{
  display:'grid',
  gap:'0.75rem',
  gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))'
 });
 const notice=document.createElement('p');
 notice.textContent='西門は閉鎖中です。荷物を運ぶ人も東門へ回ってください。';
 const route=document.createElement('p');
 route.textContent='道の順番　広場 → 果樹園の角 → 東門';
 example.append(notice,route);
 figure.append(legend,example);
 container.append(figure);
}
