# 書庫への知らせを振り分ける

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=201) 印字201頁、NC-Emerging の KA Core トピック1・2と学習成果1・2に対応する。物語の結末後、空の中継塔の「宛先と経路を調べる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| 負荷の分散 | 毎秒８件を処理能力５件ずつの受付２台に配り、各４件にする。 |
| 受付の故障 | 新しい要求から故障した受付を外す。残りの容量だけでは足りない場合は受付制限や増設を検討する。 |
| 近くの配信拠点 | 再利用できる公開地図は共有キャッシュから渡せる。個人記録は共有しない。 |
| NAT とフィルタ | アドレスとポートの変換の状態、ヘッダーの判別、本文を検査できる条件を見分ける。 |
| 学習モデルによる検知 | 警告で確認対象を絞り、記録を照合して誤報か判断する。 |
| 制御と転送 | 制御装置と連絡できなくても、この模型では有効な既存規則で転送できる。 |
| 規則の再配布 | 新経路の途中に規則を置き、入口を切り替えて、到達を確認する。 |
| 網の仮想化 | 運ぶ物理網を共有しながら、論理的なネットワークの番号を使って出口を分ける。 |
| データセンターの VXLAN | 外側の宛先で出口まで運び、出口で包みを外して仮想ネットワーク番号と元の宛先を使う。 |
| 運用の目標 | 到達と分離を目標にし、変更後に同じ目標が守られているかを検証する。 |

待ち列の例は一定の到着速度と処理速度を仮定する。キャッシュの例は公開地図が有効期間内で共有再利用できる場合を扱う。SDN の障害例は既存規則が保持され、一つの入口から新経路へ切り替える場合に絞る。VXLAN は論理的な分離と包みの処理を扱う。カプセル化の実装、データセンターの細かなトポロジー、複数入口の一貫性や更新中の全パケットの配送は未評価。 [RFC 3234](https://www.rfc-editor.org/rfc/rfc3234.html) · [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html) · [RFC 7426](https://www.rfc-editor.org/rfc/rfc7426.html) · [RFC 7348](https://www.rfc-editor.org/rfc/rfc7348.html) · [RFC 9315](https://www.rfc-editor.org/rfc/rfc9315.html)

学習成果1・2の自由な説明に代えて、装置と転送規則を選び、失敗したときに起こることと運用の判断を比較する。実機への設定、検知モデルの訓練と性能測定、コントローラーの実装は評価範囲外。

`tests/new-entrances.test.js` で10場面の正誤と保存形式を検証し、既存の SDN 模型で途中の規則が必要なことを確認した。`tests/tower-gate-quest-groups.test.js` で開放を確認した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-programmable-relay.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択順の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-programmable-relay.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 fantasy ending illustration for Japanese educational adventure CSQuest. Use the project-owned reference only for Alto's black hair, ochre scarf, blue tunic and detailed watercolor anime style. Entirely new top-down oblique composition inside a lively stone relay archive, early evening. Alto and an archivist are calmly distributing tied blue and red stacks of parchment to two staffed counters, with distinct baskets and small colored lanes made by ribbons. Beyond the large arched doorway are outlying little archive pavilions with their lamps lit. Convey synchronized service and two groups sharing the hall, warm paper textures and soft sunset shadows, no lettering, numerals, title, logo, interface, diagram or watermark.

</details>
