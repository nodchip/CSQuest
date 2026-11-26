# 書庫の通信記録から異変を調べる

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=200) 印字200–201頁、NC-Security の KA Core トピック1と学習成果1・3に対応する。物語の結末後、空の中継塔の「宛先と経路を調べる」から開く。

| 場面 | 選択で確かめること |
| --- | --- |
| 守るもの | 地図閲覧の可用性、更新の完全性、原稿の機密性を区別する。 |
| 信頼する範囲 | 公開窓口の利用と係の権限を区別し、更新時に本人と権限を確かめる。 |
| 外部に届く管理窓口 | 設定変更による露出と、承認済みか分からない変更を区別する。 |
| 閲覧の失敗 | 負荷の増加と失敗を観測事実とし、市による負荷や異変の関連は別の根拠を確認する。 |
| 記録保全と防御 | 保全できる時間がある例で、記録を残し、公開閲覧を保ったまま管理口を制限し、許可と拒否を両方試す。 |
| 記録の正しさ | 接続の保護と、保存済みの版を承認記録や信頼済みの控えと照合する作業を区別する。 |
| 処置後の評価 | 閲覧の成功率・応答時間、経路と権限、承認された更新と版の関係を監視する。 |

架空の書庫と設定・通信・版の記録を使う。事例の結果から異変の原因や実行者は確定しない。保全と封じ込めの順は、短時間で記録を保全できるという事例の条件に基づく。実システムの調査・設定と自由な説明は評価範囲外。 [NIST のリスク評価ガイド](https://csrc.nist.gov/pubs/sp/800/30/r1/final) · [NIST のインシデント対応ガイド](https://csrc.nist.gov/pubs/sp/800/61/r3/final)

`tests/new-entrances.test.js` で７場面の正誤と保存形式、`tests/tower-gate-quest-groups.test.js` で開放を検証した。`scripts/story-climax-journey.playwright.js` で新規開始から結末を経て依頼を達成した。`scripts/endgame-defensive-review.playwright.js` は検証用の保存データを使い、ローカルの Edge の幅213・390・1200 pxで誤答、キー操作、選択順の保存・再開、達成と結末絵を確認した。

既存のアルトの絵を参照して結末絵を生成し、`data/art/result-tower-defensive-review.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 fantasy ending artwork for Japanese educational adventure CSQuest. Use project-owned reference only for Alto's blue tunic, ochre scarf and dark hair, with finely textured watercolor storybook art. New composition inside a warm stone archive entrance at dawn, where Alto and an archivist compare two open paper ledgers on a wooden counter; a public visitor happily receives a map at the open serving hatch, while the separate private archive door is now safely closed. Calm, practical restoration after an outage, no confrontation, detailed paper and timber, no readable text, numbers, diagrams, logos, interface or watermark.

</details>
