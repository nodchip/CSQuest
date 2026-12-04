# 橋が混んだときに知らせを送り直す

知らせが抜けたとき、刻限が来たとき、混雑が落ち着く間の枠を試す。同じ模型の橋で、送り出す量が到着数と待ち時間にどう現れるかを比較する。

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字199頁、NC-Reliability の KA Core トピック6に対応する。物語の結末後、空の中継塔の「伝令路の混雑を調べる」から依頼を開く。輻輳の手がかりと送信枠の変化を７つの場面で比較し、最後に同じ条件での配送量と遅延を評価する。

| 場面 | 選ぶ操作と前提 |
| --- | --- |
| Tahoe の高速再送 | 先頭１通が失われ、重複ACKが３回来たら高速再送する。送信枠は１セグメントに戻し、スロースタートに入る。12通が未確認の例では切り替えのしきい値を６通とする。 |
| Reno の高速回復 | 未確認12通からしきい値を６通に設定し、重複ACK３回で枠を９通にして高速回復に入る。続くACKが未確認だったデータをすべて確認した時点で枠を６通にする。 |
| Reno の時間切れ | 再送タイマーが切れたら枠を１セグメントに戻し、スロースタートで増やす。 |
| Vegas の輻輳回避 | 送信枠12通、最短往復時間100 ms、現在150 ms。期待値120通/秒と測定値80通/秒の差を最短往復時間で換算すると、待ち列の推定は４通。教材の上限３通を超え、次の往復で枠を１通分減らす。 |
| CUBIC の増加 | 曲線が前回の基準枠12通に戻る時点と、その前後１秒・２秒の５点を比べる。目標値は順に8.8・11.6・12.0・12.4・15.2通。枠が12通に近い２区間では増加量が0.4通分、外側では2.8通分。 |
| 比較に使う記録 | 経路容量、最短往復時間、他の通信の条件をそろえて、届いた量と往復時間を測る。 |
| 練習記録から方式を選ぶ | 10秒間の比較で Reno は毎秒80通、Vegas は毎秒70通。往復時間の中央値150 ms以下を満たすのは、中央値110 msの Vegas。この例での性能条件への適合を判断する。 |

１通を同じ大きさの１セグメントとする。Reno の例では RFC 5681 が定めるしきい値の上限である未確認量の半分を使う。Vegas は枠いっぱいに送った場合の輻輳回避を扱い、基準は教材内で固定した。CUBIC の提示値は RFC 9438 §4.2 の３次関数に係数0.4を使った目標で、実際の整数の枠、Reno との共存用の計算や ACK ごとの更新は省いた。性能表の値は判断練習用に設定した。実装、実際の通信性能の測定、多重損失や複数フローでの挙動は評価範囲外。 [Tahoe・Reno の比較](https://www.icir.org/floyd/papers/sacks.pdf) · [RFC 5681](https://www.rfc-editor.org/rfc/rfc5681.html) · [Vegas 原論文](https://web.stanford.edu/class/archive/cs/cs244/cs244.1246/papers/tcp_vegas.pdf) · [RFC 9438](https://www.rfc-editor.org/rfc/rfc9438.html#section-4.2)

`tests/new-entrances.test.js` で各場面の判定、Vegas と CUBIC の数値、複数選択と途中保存の妥当性を検査した。`tests/tower-gate-quest-groups.test.js` で物語の結末前後の開放条件を検査した。

`scripts/endgame-tcp-performance.playwright.js` では先行依頼を達成した検証用の保存データを使い、Edge の幅213・390・1200 pxで分類への到達、誤答時の説明、キー操作とフォーカス、選択途中からの再開、達成ダイアログ、結末絵、達成済み表示を確認した。別の `scripts/story-climax-journey.playwright.js` では新規開始から物語の結末を経て中継塔の IPv4 依頼まで進めた。

結末絵は既存のアルトの絵を参照し、画像生成を使った。保存先は `data/art/result-tower-tcp-performance.webp`。

<details>
<summary>画像生成のプロンプト</summary>

New 16:9 ending illustration for the original Japanese fantasy education game CSQuest. Reference the project-owned image only for Alto's dark tousled hair, blue tunic, ochre scarf, and textured watercolor anime storybook style. Distinct wide composition visible from high above the relay tower dispatch balcony in late afternoon: Alto stands at left, raising a small amber signal flag as two groups of messengers carrying tied paper bundles cross a narrow stone bridge in staggered orderly groups. A few couriers wait under a weathered shelter at the near end of the bridge and the far end has cleared, showing a smooth flow after congestion was relieved. Layered cloud valley and terraced foothills, warm late light, realistic painted paper textures, an optimistic conclusion. No text, numbers, emblems, watermark, infographic, UI, or modern signage.

</details>
