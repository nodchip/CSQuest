# 天気の合図と地図の送り方

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字199頁、NC-Applications の CS Core トピック3と学習成果2を対象とする。空の中継塔の「宛先と送り方を確かめる」から「知らせに合う届け方を選ぶ」を開く。伝送速度と伝播時間は旧依頼668の模型を再利用し、同じ範囲として数える。

| 用途 | 到着時刻の検算 | 受け取り方 |
| --- | --- | --- |
| 天気の合図２枚、４刻以内 | 細道は 2 ÷ 1 + 1 = 3 刻。広道は 2 ÷ 4 + 4 = 4.5 刻。 | ２番が欠けても、３番が届いたら更新する。新しい観測が古い観測に取って代わる。 |
| 地図12枚、損失がなければ８刻以内 | 細道は 12 ÷ 1 + 1 = 13 刻。広道は 12 ÷ 4 + 4 = 7 刻。 | ２番が欠けたら、再送で補って全てを順にそろえる。この用途では復旧を待てる。 |

到着時刻は待ち行列・損失のない１回線で、全量を送り出す時間と最後の札の伝播時間の和。損失は別の固定試験であり、再送込みの到着時刻を示すものではない。順序と再送の説明は [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html)、アプリケーションが損失や順序に対処する必要がある場合の説明は [RFC 8085](https://www.rfc-editor.org/rfc/rfc8085.html) と照合した。

自由記述の代替として与えられた条件から回線と受け取り方を選び、誤答時に数値と用途に即したヒントを読む。要件を自分で聞き取ること、実回線の計測、混雑や再送を含めた到着時刻の予測は評価しない。

`tests/new-entrances.test.js`、`tests/link-choice.test.js`、`tests/transport-needs.test.js` で判定と模型を検査した。`scripts/endgame-network-needs.playwright.js` で Edge の幅 213・390・1200 px の各画面で、分類からの到達、誤答、キーボード操作、設問とダイアログのフォーカス、選択の保存・再開、達成と結末絵の読み込みを確認した。`scripts/story-climax-journey.playwright.js` では新規開始から結末後のこの依頼まで進み、合計52件を達成した。

結末絵は既存のアルトの絵を参照し、組み込みの画像生成で制作した。保存先は `data/art/result-tower-network-needs.webp`。

<details>
<summary>画像生成のプロンプト</summary>

Create a brand-new landscape 16:9 end-of-quest illustration for the original Japanese educational fantasy game CSQuest. Use the provided project-owned image as a reference for Alto (messy charcoal-blue hair, blue rolled-sleeve tunic, mustard scarf) and warm, textured watercolor-anime storybook style only. Create a distinct scene: inside a stone and timber mountain relay tower at golden hour, Alto checks the results of two deliveries at a worktable: a small signal lamp glows beside a light slip for the urgent weather signal, and a complete set of sorted map sheets sits neatly stacked in a wooden tray beside an open courier satchel. In the background, two tiny relay beacons are visible through an arch above a cloud-filled valley. Show the successful conclusion through his relaxed, satisfied expression and the two deliveries visibly accounted for. Painterly with clear readable silhouette and warm color, no lettering, numbers, watermarks or UI.

</details>
