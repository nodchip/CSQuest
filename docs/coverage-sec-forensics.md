# SEC-Forensics：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.262–263。すべて KA Core。[既存調査](sec-forensics.md)と教材を照合した。法域別の法的判断や実際の調査能力は固定例では評価できない。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | デジタル調査の原則と方法 | 検証済み | 範囲、原本保全、取得、整理、複数の根拠の比較、報告の順を選択 |
| 2 | KA Core | 調査を支えるシステム設計 | 検証済み | 必要な項目と時刻、連続番号、アクセス制限、別の保管先を組み、本人情報の範囲を選ぶ |
| 3 | KA Core | OS・ファイル・アプリ・Web・ネットワーク・モバイル・DB 等の調査 | 検証済み | 各層の出所と時刻、保存範囲、違う記録の識別子を比較し、推測と観測を区別 |
| 4 | KA Core | 調査への妨害と防止 | 検証済み | 欠落、時刻の食い違い、変更の所見を識別し、独立したログと照合値の保護を選択 |
| 5 | KA Core | インシデント対応の過程 | 検証済み | 準備から検知・分析、封じ込め、原因対処、検証された復旧、学びの反映を選ぶ |
| 6 | KA Core | 証拠規則と法域差 | 検証済み | 資料の取得・使用、真正性、関連性と地域の違い、範囲外の扱いを選ぶ |
| 7 | KA Core | 証拠の保護・管理・保管の連鎖・報告・証言 | 検証済み | 識別・封印、受渡しの記録・保持と廃棄、方法と限界を報告 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
| --- | --- | --- | --- | --- |
| 1 | KA Core | デジタル調査と実施方法の説明 | ゲーム内の代替評価を検証済み | 範囲、取得、保全、分析、結果を、元の記録を変えずに進める手順へ対応 |
| 2 | KA Core | 調査支援ソフトの設計・実装 | ゲーム内の代替評価を検証済み | 監査記録の項目、更新と保管の分離、照合値、欠けた記録の確認を設計部品として選ぶ |
| 3 | KA Core | 押収データの利用に関する法的要件 | ゲーム内の代替評価を検証済み | 許可の対象・期間、別の管理主体、使用と保管・提出の条件を固定の記録から判断 |
| 4 | KA Core | 取得から廃棄までの保管の連鎖 | ゲーム内の代替評価を検証済み | 受取・移動・分析・保管や保存指示・認められた廃棄を記録に対応させる |
| 5 | KA Core | 法令に従うドライブからの抽出 | ゲーム内の代替評価を検証済み | FAT12の架空イメージを読取り専用で開き、許可したフォルダーのみ検索して原本・写しの照合を比較 |
| 6 | KA Core | 専門家証言の責任 | ゲーム内の代替評価を検証済み | 自分が確かめたこと、方法の限界、未確認の仮説、依頼者と説明の独立性を選ぶ |
| 7 | KA Core | イメージから検索語でデータを回復 | ゲーム内の代替評価を検証済み | 二つの許可ファイルに対し、検索語FERRYの一致とファイル・行・記録時刻を照合 |
| 8 | KA Core | アプリ・Web 等の履歴から再構成 | ゲーム内の代替評価を検証済み | 実SQLiteに三つの時差付き記録を入れ、共通の時点で並べ、最初に観測した操作を選ぶ |
| 9 | KA Core | ネットワーク通信の取得・分析 | ゲーム内の代替評価を検証済み | 自分で作ったループバックTCP通信を端点で記録し、３メッセージの順・ラベル・長さと層の違いを分析 |
| 10 | KA Core | モバイル調査の課題への対処 | ゲーム内の代替評価を検証済み | 端末の状態・同期・バックアップ・暗号化、端末に触れる権限、許可されたエクスポートと根拠の範囲を選ぶ |
| 11 | KA Core | ツールによる侵害調査 | ゲーム内の代替評価を検証済み | 写しのハッシュ照合と二つの独立した記録の相違から、追加確認の必要を選ぶ |
| 12 | KA Core | 調査妨害の特定と軽減 | ゲーム内の代替評価を検証済み | 連番・別系統の時刻・照合値から不整合を見つけ、別の保管と変更検出を使う |

286の照合札は架空の記号で、実際のハッシュ計算ではない。一致は出所や取扱いの証明ではなく、不一致も行為者や故意を特定しない。[NIST IR 8387](https://nvlpubs.nist.gov/nistpubs/ir/2022/NIST.IR.8387.pdf) と固定模型の制約は[既存調査](sec-forensics.md)を参照。

834は受付と台帳の固定の３記録を時刻順に選び、閲覧許可または拒否の記録を読む。片方の場面では受付記録の一部が欠ける。番号は接続の識別子であり、実際の人物を証明せず、記録外の出来事や流出の有無も決定しない。`tests/audit-timeline.test.js` は記録の並び、場面ごとの判定、途中復元を検査する。[NIST SP 800-92](https://csrc.nist.gov/pubs/sp/800/92/final) を参考にする。共通時計と提示された記録の正確な複製を仮定し、実データ・時刻のずれ・改変・法域別の手続は扱わない。

操作、検証、評価の範囲は[原本に手を加えず、港の案内が止まった理由を記録から調べよう](workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident-audit.md)を参照。

操作、検証、評価の範囲は[変わった時刻と操作した係を、別の帳面で照合できるようにしよう](workshop-design-an-independent-audit-log-with-protected-sequence-and-time-audit.md)を参照。

操作、検証、評価の範囲は[時計の書き方が違う記録を、同じ時刻へ揃えて並べよう](workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones-audit.md)を参照。

操作、検証、評価の範囲は[調べてよい帳面だけを、原本と同じ写しから探そう](workshop-recover-a-permitted-note-from-a-verified-training-disk-image-audit.md)を参照。

操作、検証、評価の範囲は[工房の二つの道具の間で、どの知らせが届いたか記録しよう](workshop-record-the-length-and-order-of-owned-loopback-ferry-messages-audit.md)を参照。

操作、検証、評価の範囲は[持ち歩く道具の記録を、許された方法で保全しよう](workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original-audit.md)を参照。

操作、検証、評価の範囲は[帳面の抜けを見つけ、別に保っていた記録と照らそう](workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records-audit.md)を参照。

操作、検証、評価の範囲は[案内の異常を確認し、影響を広げずに受付を戻そう](workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service-audit.md)を参照。

操作、検証、評価の範囲は[記録を調べる許可と、証拠として示す条件を分けよう](workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records-audit.md)を参照。

操作、検証、評価の範囲は[預かった証拠が誰の手を通ったか記録し、分かった範囲を説明しよう](workshop-document-evidence-custody-from-collection-through-disposal-and-testimony-audit.md)を参照。
