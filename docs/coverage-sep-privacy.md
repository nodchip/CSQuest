# SEP-Privacy：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.278–279。[追跡方法](coverage-status.md)に従う。未照合は未実装の証拠ではない。固定例は実際の匿名性・法令適合を保証しない。

## トピック

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 広範なデータ収集の影響 | 検証済み | 門と料金の記録、顔の照合・携帯端末、クラウドと AI における収集と再利用の影響を操作し、不要な項目を減らす。 |
| 2 | CS Core | 匿名性・仮名性・身元 | 検証済み | 番号・対応表・追加情報によって識別できる条件を比較し、匿名性と仮名性を区別する。 [検証記録](endgame-privacy-audit.md) |
| 3 | CS Core | 技術による保護 | 検証済み | 本文を開く場所、メタデータ、端末の扱いを暗号化の方式ごとに比較し、局所差分プライバシーの確率比と精度を調べる。 |
| 4 | CS Core | 市民的自由・権利・文化差 | 部分 | 1307で架空の村の語り手と保存会の希望を比較。1308で集会の参加記録と萎縮の可能性を扱う。実際の文化差や権利の全範囲は未評価。 |
| 5 | KA Core | プライバシーの哲学的・法的概念 | 未照合 | 関連体験の対応は未確認。 |
| 6 | KA Core | 地域の法的基盤 | 未照合 | 法域ごとの教材と検証は未確認。 |
| 7 | KA Core | 実務分野の法制 | 未照合 | 法域や業務の条件に応じた教材は未確認。 |
| 8 | KA Core | 人を対象とする研究と法を超える原則 | 未照合 | 関連体験を原典の範囲と照合していない。 |
| 9 | KA Core | 表現の自由と制限 | 未照合 | 関連体験の対応は未確認。 |
| 10 | KA Core | 投稿・モデレーション・責任 | 未照合 | 関連体験の対応は未確認。 |

## 例示学習成果

| 番号 | 区分 | 要約 | 状態 | 体験と残る範囲 |
|---|---|---|---|---|
| 1 | CS Core | 取引・蓄積データの脅威への対策を評価 | ゲーム内の代替評価を検証済み | 受取帳と集計用の保管庫で、収集項目、閲覧範囲、公表の方法を選ぶ。 [検証記録](endgame-privacy-audit.md) |
| 2 | CS Core | 広範な監視における収集の役割を説明 | ゲーム内の代替評価を検証済み | 札、支払い、顔の照合、端末の記録を対応させ、同じ番号の連結で分かることと、本人や途中の移動に関する限界を選ぶ。 |
| 3 | CS Core | 匿名性と仮名性の概念・目的を区別 | ゲーム内の代替評価を検証済み | 番号で同じ人の記録を結び付ける仮名と、他の情報でも識別可能かを確かめる匿名性を区別する。 [検証記録](endgame-privacy-audit.md) |
| 4 | CS Core | 差分プライバシーや E2E 暗号化の影響を説明 | ゲーム内の代替評価を検証済み | 本文と配送記録を区別し、二値ランダム化応答の 1 回・2 回の確率比、全体の推定と誤差を確かめる。 |
| 5 | CS Core | 文化によるプライバシー等の違いを特定 | 部分 | 1307で二つの架空の村と村内の希望を比較。実在する文化の比較や個々の文化を代表する結論は未評価。 |
| 6 | KA Core | 法的保護の哲学的基礎を議論 | 未照合 | 関連体験の対応は未確認。 |
| 7 | KA Core | 法令や法を超える原則を批評 | 未照合 | 法域を指定した比較と自由な批評は未確認。 |
| 8 | KA Core | 適切な表現の自由を可能にする戦略 | 未照合 | 関連体験の対応は未確認。 |

依頼27・194・196・332・333の前提は [SEP-Privacy](sep-privacy.md)、[DM-Security](dm-security.md)、[DM-SEP](dm-society.md) を参照。`tests/privacy.test.js`、`tests/data-privacy-security.test.js`、`tests/aggregate-inference.test.js`、`tests/quasi-identifiers.test.js`、`tests/privacy-release.test.js` は各固定模型の判定・復元等を検査するが、実運用の安全性を証明しない。

依頼988の出典、７日間の仮定と検証・限界は [SEP-Security](coverage-sep-security.md) を参照。固定された門の記録であり、広範な監視の実際の影響全体は扱わない。

依頼1307は [UNESCO の無形文化遺産の倫理原則](https://ich.unesco.org/en/ethics-and-ich-00866) の対話・参加と同意、および [世界人権宣言](https://www.ohchr.org/en/UDHR/Documents/60UDHR/DECLARATION.pdf) の12・19・20条を参考とする。村、条件と判断は架空で、現実の文化や法的義務を一般化しない。`tests/cultural-archive-privacy.test.js` で全選択肢と聞き取り・復元を検査。

依頼1308は [国連の平和的集会とデジタル技術に関する指針](https://www.ohchr.org/sites/default/files/2024-03/Toolkit-law-enforcement-Component-on-Digital-Technologies.pdf) の監視による萎縮への懸念を参考とする。架空の集会準備で記録・掲示・保存を比較し、具体的な法的評価、実際の行動変化や人数だけの公開の匿名性は証明しない。`tests/assembly-privacy.test.js` で全８設定の指摘、聞き取りと保存を検査。

依頼 `guide-travel-data` の操作、検証、評価の範囲は[旅の記録がどうつながるか調べる](guide-travel-data-audit.md)を参照。

依頼 `guide-private-reports` の操作、検証、評価の範囲は[伝言を隠して、希望の傾向を知らせる](guide-private-reports-audit.md)を参照。
