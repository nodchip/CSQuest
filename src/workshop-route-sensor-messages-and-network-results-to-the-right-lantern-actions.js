function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const lanternEventDispatch={
 sensor:step(["点灯、点灯のまま、消灯。受信後に値で処理を選ぶ","点灯、消灯、消灯。値が40を一度でも越えたら消す","50で必ず点灯し、30と70では切り替えない"],0,["30で点灯します。50は二つの境目の間なので状態を保ち、70で消えます。二つの境目を使うと、値の小さな揺れで切り替わり続けるのを抑えられます。","消灯するのは60を越えたときです。","50は点灯と消灯のどちらにも切り替えません。"],{caption:"光の知らせを一つずつ送ります。最初は灯りが消えている",columns:["受信順","光の値","灯りの切り替え"],rows:[["１","30","40未満で点ける"],["２","50","40以上60以下は今の状態を保つ"],["３","70","60より大きいと消す"]]}),
 queue:step(["通信の失敗や古い連絡も成功扱いし、操作を終了する","種類ごとの処理へ送り、古い番号は使わない。応答があっても成功状態と内容を別々に確認する","どのメッセージでも灯りを消す。404も応答を得たので成功として保存する"],1,["失敗のあとも直前の表示を保ち、何をやり直すかを伝えられます。","イベントの種類で処理を選びます。FetchはHTTPの失敗状態でも応答を返すので、通信自体が切れた場合と区別し、状態と本文を検査します。","応答があることと、依頼が成功したことは別です。"],{caption:"別の部屋から届くメッセージと通信の結果",columns:["出来事","届く値","処理する前に確認すること"],rows:[["部品間メッセージ","種類、順番の番号、光の値","番号と、受け付ける種類"],["サーバーからの返答","状態404、または成功と期待したデータ","処理結果も応答のデータも確かめる"],["通信の途中で切断","応答を受け取れない","失敗として案内し、やり直しを選べる"]]}),
};
import {drawNoticeLogicTable} from "./garden-notice-logic.js";

export function drawSensorQueue(container,plot) {
  drawNoticeLogicTable(container,plot);
  const controls=document.createElement("div");
  controls.className="actions";
  const status=document.createElement("p");
  status.setAttribute("role","status");
  status.textContent="最初は灯りが消えています。光の値を送れます。";
  let lit=false, nextId=0, received=0;
  for(const reading of [30,50,70]){
    const button=document.createElement("button");
    button.type="button";
    button.textContent="光の値 "+reading+" を送る";
    button.addEventListener("click",()=>{
      const channel=new MessageChannel();
      const sequence=++nextId;
      channel.port1.onmessage=event=>{
        channel.port1.close();
        channel.port2.close();
        const {id,value}=event.data;
        if(id<=received)return;
        received=id;
        if(value<40)lit=true;
        if(value>60)lit=false;
        status.textContent="光の値 "+value+" を受信。"+(lit?"灯りは点いています。":"灯りは消えています。");
      };
      channel.port2.postMessage({id:sequence,value:reading});
    });
    controls.append(button);
  }
  container.append(controls,status);
}
