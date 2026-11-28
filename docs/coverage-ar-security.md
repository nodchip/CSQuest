# AR-Security：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.107–108。[既存の調査](ar-security.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。親子の重複は集計時に検討する。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 安全なハードウェアの原則 | 部分 | 180・1088などで脅威と加速の固定例を比較。実機の安全性は未評価。 |
| 1a | KA Core | ハードウェアのリスク分析、資産保護、脅威モデル | 検証済み | 資産、権限、信頼境界、起こりやすさと影響、予防・検出・復旧の分担と前提。 |
| 1b | KA Core | 暗号処理のハードウェア加速 | 検証済み | CPU専用暗号命令と別装置、固定費と仕事量の比較、暗号と認証の結果の照合、鍵の保護との違い。 |
| 1c | KA Core | 仮想化支援と OS 隔離 | 検証済み | 二段の変換と権限、特権操作、装置とメモリの割当て、ゲストOSとホストカーネルを共有する容器の比較。 |
| 2 | KA Core | 信頼の起点と PUF | 検証済み | 保護された検証の起点と検証の連鎖、物理的な個体差、登録・再測定、揺れ、誤受入れ・誤拒否。 |
| 3 | KA Core | ハードウェア乱数生成器 | 検証済み | 物理情報、取り込んだ値の調整、決定的生成器、CPUの出力機能、成功の確認、健全性の検査と限界。 |
| 4 | KA Core | メモリ保護の拡張 | 部分 | 255・494で範囲検査と投機の限定模型。実 ISA と一般の保護は未評価。 |
| 4a | KA Core | 実行時のポインタ範囲検査 | 検証済み | 始点・残り・長さ、アクセス全体の境界と権限を検査し、領域外要求を実行前に拒否する。 |
| 4b | KA Core | マイクロアーキテクチャ水準の保護 | 検証済み | 命令の結果と内部の共有資源の違い、更新、提供元の保護設定、異なる信頼範囲の分離、通常作業の性能と設定の確認。 |
| 4c | KA Core | ISA 水準の保護 | 検証済み | CHERIを例に、タグ、範囲、権限を持つ能力、権限を狭める導出、互換性・資源・寿命の課題。 |
| 5 | KA Core | 信頼された実行環境 | 部分 | 258・1090・1091で証明や境界の限定模型。実 TEE の隔離は未評価。 |
| 5a | KA Core | TEE の信頼基盤の保護 | 検証済み | ハードウェア・保護ファームウェア・ゲストと確認役の分担、検証方針、版・更新・監査。 |
| 5b | KA Core | TEE による仮想マシンの保護 | 検証済み | 処理中のメモリ隔離の目的、構成証明、現在の照会、期待測定値、最低の版、受取先の鍵と移動。 |
| 5c | KA Core | TEE によるコンテナの保護 | 検証済み | 保護する実行環境、容器の識別値、役割、受入れの根拠と秘密の受渡し。 |
| 5d | KA Core | 信頼されたソフトウェアモジュール | 検証済み | 小さな信頼範囲、入力の形式・値、確認した写し、必要な出力と開示範囲、運用の確認。 |
| 6 | KA Core | プライバシーを保つ処理と準同型暗号 | 検証済み | 公開鍵による暗号化、復号鍵なしの暗号文評価、加算と乗算、容量・復号の余裕・演算の範囲、結果の開示・正しさの別確認。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 安全なハードウェアの原則とリスク分析・資産保護を論じる | ゲーム内の代替評価を検証済み | 工房の四資産に対して守る操作と条件を確認し、リスクの比較、対策の比較、再確認の備えを選ぶ。 |
| 2 | KA Core | PUF による装置固有識別を要約 | ゲーム内の代替評価を検証済み | 同じ装置と別の装置の測定を比べ、照合の境界と二種類の誤り、再測定の条件を選択して説明を組み立てる。 |
| 3 | KA Core | 専用ハードウェアのある乱数生成器とないものを区別 | ゲーム内の代替評価を検証済み | 専用命令で受け取る種向け出力と決定的生成器の出力、専用回路を直接使わないOSの乱数の利用を分類し、異常を扱う。 |
| 4 | KA Core | ISA 水準のメモリ保護の利点・欠点を列挙 | ゲーム内の代替評価を検証済み | ページと細かい範囲、タグと導出、過剰権限を避ける利点と、互換や記憶の費用、範囲内や寿命の別確認を選ぶ。 |
| 5 | KA Core | 仮想マシン向け TEE の設計課題を説明 | ゲーム内の代替評価を検証済み | 信頼する部分、証明と鍵の結び付け、実行・更新・移動、可用性の条件を選択して説明する。 |

依頼1088は [Intel の AES 専用命令](https://www.intel.com/content/www/us/en/developer/articles/technical/advanced-encryption-standard-instructions-aes-ni.html)と [Arm の暗号アクセラレータ](https://developer.arm.com/-/media/Arm%20Developer%20Community/PDF/PSA/DEN0083_PSA_TBSA-M_1.0-bet2.pdf)を参考に、汎用命令・CPU の専用命令・外付け装置の仮の時間を比較する。`tests/crypto-acceleration.test.js` で９条件、保存と達成を検査。時間は架空であり、実際の暗号実行、性能、電力や安全性は未評価。

依頼1089は暗号加速の比較に加え、暗号化のみと改ざん検出を備える保護を選ぶ。鍵の安全な共有と認証付き暗号の正しい実行を仮定し、実暗号・鍵管理・実装の安全性は評価しない。`tests/compute-rescue-journey.test.js` は順序と選択を検査する。

依頼1090は [Google Cloud の保護された容器と構成証明](https://docs.cloud.google.com/docs/security/confidential-space)および [Confidential Containers の方針](https://confidentialcontainers.org/docs/attestation/policies/)を参考に、署名を確認した後、照会・容器の識別値・信頼基盤・宛先の固定結果と方針を照合する。`tests/confidential-container.test.js` は６証拠と24通りの項目確認順、署名無効、途中復元と達成を検査する。検証器・鍵・基準は正しいと仮定し、実装、TEE の隔離、容器の脆弱性や出力は未評価。

依頼1091は [Intel のエンクレーブ境界](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sgx-web-based-training.html)と [境界を越えるデータの説明](https://www.intel.com/content/www/us/en/developer/articles/code-sample/intel-software-guard-extensions-developing-a-sample-enclave-application.html)を参考に、外側の値の検査後の変更と内部の写し、外への出力を比較する。`tests/enclave-boundary.test.js` は４操作列・順序・保存と達成を検査。単一値の写しが安定する理想模型で、実 TEE のコピー中の競合やサイドチャネルは未評価。

操作、検証、評価の範囲は[工房を守る分担が決まりました](workshop-guard-the-assets-that-keep-it-running-audit.md)を参照。

操作、検証、評価の範囲は[確認した封印で記録が届きました](workshop-seal-the-records-at-the-right-workbench-audit.md)を参照。

操作、検証、評価の範囲は[二つの仕事部屋の道具が分かれました](workshop-give-each-workroom-a-separate-map-audit.md)を参照。

操作、検証、評価の範囲は[工房に戻った印を照合できました](workshop-recognize-each-seal-without-confusing-their-marks-audit.md)を参照。

操作、検証、評価の範囲は[揺らぎを使う道具を点検できました](workshop-check-the-source-of-each-unpredictable-mark-audit.md)を参照。

操作、検証、評価の範囲は[札の範囲に収まる記録だけを移せました](workshop-measure-the-whole-record-before-moving-it-audit.md)を参照。

操作、検証、評価の範囲は[機密の仕事を分けて運べるようになりました](workshop-keep-the-quiet-work-on-a-separate-bench-audit.md)を参照。

操作、検証、評価の範囲は[確認した仕事部屋に鍵が届きました](workshop-check-the-room-before-sending-the-key-audit.md)を参照。

操作、検証、評価の範囲は[保護された台から必要な合計が届きました](workshop-open-only-the-right-parcel-at-the-guarded-bench-audit.md)を参照。

操作、検証、評価の範囲は[封を開けずに集めた答えが届きました](workshop-add-the-records-without-opening-their-seals-audit.md)を参照。
