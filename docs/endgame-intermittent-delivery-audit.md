# 霧が晴れるまで知らせを預かる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=201) 印字201頁、NC-Mobility の KA Core トピック3・4と学習成果3・4に対応する。物語の結末後、空の中継塔の「宛先と送り方を確かめる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| Bluetooth LE 計測器 | 近くの機器を探し、直接接続し、測定値の通知を有効にして受け取る。 |
| 遠隔の書庫 | 受信機が計測値を受け取った後、書庫への別の接続が使えるときに転送する。 |
| アドホック網 | 固定の基地局を使わない構成では、同時につながるＡ–ＢとＢ–Ｃの２区間を使う。 |
| 中継端末が移動 | 使えなくなった経路を更新し、新しくつながるＡ–Ｄ–Ｃを選ぶ。 |
| 保存・運搬・転送 | １刻目にＢに渡し、２刻目はＢが保持、３刻目にＣへ転送する。 |
| 届く時刻の比較 | 早く届くのは、１刻目に中継者に渡す経路より、２刻目に直接渡す経路。 |
| 期限 | 次の接触が期限より後にしかない場合は、期限内には届かない。 |
| 実用例 | 計測器と受信機の直接通信、調査隊の複数区間通信、宇宙ステーションのデータの遅延耐性通信を選び分ける。 |

BLE の場面は接続後の測定値通知に絞り、サービス探索の個々の手順を省く。アドホックの場面は経路を探した結果を示す。DTN の場面は予定を知っている接触、１通の知らせ、各刻につき１回の受け渡しを仮定する。期限は Bundle Protocol の寿命に対応する考え方を使う。 [Bluetooth SIG の計測通知仕様](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/HRS_v1.0/out/en/index-en.html) · [AODV の経路探索](https://www.rfc-editor.org/rfc/rfc3561.html) · [Bundle Protocol](https://www.rfc-editor.org/rfc/rfc9171.html) · [NASA の宇宙ステーションでの DTN](https://www.nasa.gov/glenn/glenn-expertise-space/scan/high-rate-delay-tolerant-networking/)

学習成果3・4の自由な説明に代えて、適した通信方式を選び、経路や受け渡しを組み立て、期限内に届くか判断する。実機の設定、経路探索の実装、複製や保管容量が競合する場合の評価は範囲外。

`tests/new-entrances.test.js` で８場面の判定と保存形式を検証し、既存の遅延耐性通信のモデルで最も早い配送や保持の結果を照合した。`tests/tower-gate-quest-groups.test.js` で開放を確認した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-intermittent-delivery.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択順の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-intermittent-delivery.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending artwork for Japanese fantasy learning adventure CSQuest. The project-owned reference is only for Alto's black hair, blue tunic, ochre scarf and textured watercolor storybook style. Distinct composition from the far bank of a forest river at blue dawn. A mid-route female courier has just reached the bank by tiny wooden ferry and hands a sealed parchment out to a waiting village courier with a lantern on the dock. Alto stands on a higher step, still holding a small crystal signal receiver. Mist parts over the river and a few lanterns mark the separate legs of the journey. Natural elation and practical gear, textured watercolor anime and strong foreground gesture, no letters, numbers, signage, diagram, interface, logos or watermark.

</details>
