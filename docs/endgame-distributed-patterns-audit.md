# 水位を見守る網

[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字199頁、NC-Applications の CS Core トピック2に対応する。空の中継塔の「塔の記録を受け取る」から「水位を見守る網を組み立てる」を開く。要求と応答、仲間からの地図の取得には旧依頼62・667で扱った考え方を用いる。共通の内容は一度だけ数える。

| 用途 | 選択と考え方 |
| --- | --- |
| 最新の正式な記録を表示 | 端末がクライアントとして要求し、書庫がサーバーとして応答する。 |
| 書庫と通信できないときに地図を共有 | 端末同士で提供し合う P2P を使い、版２を持つ仲間に頼む。 |
| 夕方だけ増える閲覧に対応 | クラウドの共有資源から閲覧用サーバーを増やし、需要が下がれば返す。 |
| 広域回線が切れてもすぐ警報を出す | 水門のそばで測定し、その場でしきい値を判定する。 |
| 近隣を集計して長期保存 | 水門側で警報、フォグの中間拠点となる複数の塔で地域の集計、クラウドの書庫で保存する。 |
| 構成を組み合わせる | クラウド上に応答するサーバーを置ける。P2Pでデータを提供し合いながら、別のサービスで仲間の一覧を管理できる。 |

端末が資源を提供し合う構成、共有資源の確保と解放、端末近くと中間拠点での処理を照合した。フォグで中間の塔を用いるのはこの観測網の例で、配置は用途に応じて変わる。書庫への回線が切れる場面では、仲間との回線は利用でき、版の違いも分かると仮定する。 [RFC 5694](https://www.rfc-editor.org/rfc/rfc5694.html) · [NIST SP 800-145](https://csrc.nist.gov/pubs/sp/800/145/final) · [NIST SP 500-325](https://csrc.nist.gov/pubs/sp/500/325/final)

固定要件から構成や処理順を選ぶ。動的な構成変更の実行、レプリカの同期、運用コストや遅延の実測、自由なシステム設計は評価しない。

`tests/new-entrances.test.js` と `tests/tower-gate-quest-groups.test.js` で正答と開放を検査した。`scripts/endgame-distributed-patterns.playwright.js` でローカルの Edge を使い、幅 213・390・1200 px の到達、誤答、キーボード、選択順の途中保存・再開、達成と結末絵の表示を確認した。`scripts/story-climax-journey.playwright.js` では新規開始から結末を経て依頼を達成した。

結末絵には既存のアルトの絵を参照し、組み込みの画像生成を使った。保存先は `data/art/result-tower-distributed-patterns.webp`。

<details>
<summary>画像生成のプロンプト</summary>

Fresh 16:9 quest ending artwork for the original Japanese fantasy education game CSQuest. Reference the provided project-owned image for Alto's dark blue tousled hair, blue tunic, mustard scarf, and warm textured watercolor-anime storybook style only. Distinct high angled view inside the tower's river observation gallery in late afternoon. Alto smiles as he lays several slips with tiny pictorial river marks beside a completed large river chart on the wide table. Through a tall open arch, see a winding river with an illuminated warning lamp at a nearby waterside hut and further lanterns at two watch towers toward the mountains. A shelf of neatly arranged scrolls suggests the completed report has reached the archive. Focus on the visible local lamp and the regional report coming together. Hand-painted texture and natural lighting, no words, numbers, logo, diagram labels, watermark, or game interface.

</details>
