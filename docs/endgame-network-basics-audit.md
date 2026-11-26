# 村の知らせが通る道を調べる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=198) 印字198頁、NC-Fundamentals の CS Core トピック1と学習成果2に対応する。物語の結末後、空の中継塔の「宛先と送り方を確かめる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| 村どうしをつなぐ目的 | 離れた書庫の利用、地図の共同更新、急ぐ知らせの伝達を選ぶ。 |
| 通信する側と取り決め | クライアント、サーバー、プロトコルを要求と応答で区別する。 |
| 区間と運ぶ単位 | IP アドレス、リンク、パケット、フレームの働きを対応づける。 |
| 容量とグッドプット | 回線容量８ Mbit/sに対して、２秒で届いた本文10 Mbitは平均５ Mbit/s。 |
| 遅延と未到着率 | 片道60 ms、返事まで140 ms、期限までに届かなかった５通を区別する。 |
| 輻輳 | 一時的に処理能力を超えた量が届くと、待ちが増え、満杯なら捨てられる場合がある。 |
| 途切れる接続 | 緊急通知に別の届け方を残し、地図は更新時刻の分かる控えを持てるようにする。 |
| 利用しやすさと個人の記録 | 公開情報と個人の記録を分離し、回線の条件が違う村で役立つか確認する。 |

測定値はいずれも固定例。本文の量にはヘッダーや再送の重複を含めない。期限を設けた未到着率は観測中に届かなかった割合であり、その後の到着は扱わない。学習成果2の自由な列挙と定義に代えて、端末・データの単位・測定値と用語を対応づける。実網の測定、社会的な効果の調査、自由な説明は未評価。 [RFC 894](https://www.rfc-editor.org/rfc/rfc894.html) · [RFC 7679](https://www.rfc-editor.org/rfc/rfc7679.html) · [RFC 7680](https://www.rfc-editor.org/rfc/rfc7680.html) · [RFC 8238](https://www.rfc-editor.org/rfc/rfc8238.html) · [RFC 6973](https://www.rfc-editor.org/rfc/rfc6973.html)

`tests/new-entrances.test.js` で８場面の正誤と保存形式、`tests/tower-gate-quest-groups.test.js` で開放を検証した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-network-basics.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-network-basics.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original wide 16:9 ending illustration for the Japanese fantasy learning adventure CSQuest. The project-owned reference is only for Alto's dark hair, blue tunic, ochre scarf and textured watercolor anime storybook style. Different shot at a morning village square after rain, where Alto hands a freshly copied flood-route map to a village shopkeeper at a small public notice counter. A second courier holds a sealed envelope for the archive, and across the river valley two small settlements have their relay lanterns lit. Daily life, restored paths, natural expressions, warm moist stone and paper, no readable text, lettering, numbers, graphical overlay, interface, brand or watermark.

</details>
