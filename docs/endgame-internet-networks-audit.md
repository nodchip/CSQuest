# 書庫の地図が届く網

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字198頁、NC-Fundamentals の CS Core トピック2と学習成果1に対応する。空の中継塔の「宛先と送り方を確かめる」から「書庫の地図が届く網をたどる」を開く。旧依頼517の接続・中継・複製を現在の冒険で扱い、経路を交換する取り決めと自律システムの設問を加えた。共通の内容は一度だけ数える。

| 条件 | 正しい操作 |
| --- | --- |
| 写しがなく、相互接続点で直接交換する取り決めがない | 村の ISP → 中継事業者 → 書庫の配信元と選ぶ。 |
| 相互接続点で経路を交換し、村の ISP は直接の経路を優先する | 村の ISP → 相互接続点 → 書庫の配信元と選ぶ。 |
| 有効な写しがあり、利用者の要求は近くの配信拠点へ案内された | 村の ISP → CDN の配信拠点と選ぶ。今回の要求はそこで処理される。 |
| ISP と書庫の網はつながっているが、外向けの経路方針を別々に持つ | 接続後も別々の AS として扱う。 |

中継経由と相互接続点での直接交換、共通の経路方針を持つ AS、配信拠点での提供を確認した。相互接続点は網同士がトラフィックを交換するための設備として模型に置いた。CDN の拠点選択と写しの更新は設問の前提に与える。[Internet Society](https://www.internetsociety.org/our-work/connectivity/peering/) · [RFC 1930](https://www.rfc-editor.org/rfc/rfc1930.html) · [RFC 7336](https://www.rfc-editor.org/rfc/rfc7336.html)

自由な説明の代替として、条件から順番を選んで経路を作り、AS の境界を選ぶ。個別事業者の網を調査する力、実際の BGP 経路選択や設定、自由な説明は評価の範囲外。

`tests/new-entrances.test.js` と `tests/tower-gate-quest-groups.test.js` で正答、順番の誤り、保存の復元と開放を検査した。`scripts/endgame-internet-networks.playwright.js` でローカルの Edge を使い、幅 213・390・1200 px の分類到達、誤答、キーボード、選択順の保存・再開、達成と結末絵の表示を確認した。`scripts/story-climax-journey.playwright.js` では新規開始から結末を経てこの依頼を達成した。

結末絵には既存のアルトの絵を参照し、組み込みの画像生成を使った。保存先は `data/art/result-tower-internet-networks.webp`。

<details>
<summary>画像生成のプロンプト</summary>

A new 16:9 quest ending illustration for the original Japanese fantasy educational game CSQuest. Reference the provided project-owned illustration for Alto's charcoal-blue messy hair, blue tunic, mustard scarf, and warm watercolor-anime storybook rendering. Distinct new composition: Alto stands with a calm smile on a high outdoor relay-tower balcony in clear early morning, opening a just-delivered illustrated map from a distant library while a small blue delivery pennant has been raised on the balcony. Beyond him three visibly different mountain settlements are connected across a soft cloud valley by stone bridges or hill paths and tiny lit relay stations. The scene should suggest separate settlements working together and the distant map finally reaching the tower. Soft warm light with clear silhouettes and rich paper texture. No letters, numbers, watermark, diagram labels, or UI.

</details>
