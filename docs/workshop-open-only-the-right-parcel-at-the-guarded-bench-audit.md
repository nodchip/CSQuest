# 保護された台から必要な合計が届きました

CS2023 の AR-Security を扱う。保護された環境と容器を確かめ、使う資料を検査し、工房が必要な答えだけを返した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 容器と役割の固定方針 | 直接 | Nodeで二つの架空の容器の文字列をSHA-256で比較。保護環境の報告・容器の識別値・役割が揃った1件を受理し、各項目が合わない3件を保留した。 |
| 資料を受け取って結果を返す | 直接 | 入力の長さ・型・範囲を確認し、作業用の写しの合計13だけを返した。違う長さ、数字でない値、範囲外の三件を拒否した。 |
| 信頼と境界の見直し | 代替 | 容器とモジュールの保護範囲や出口、ログ、更新と依存、集計値の開示を条件別に選ぶ。 |

実行したのは構成情報を模したローカルの方針と、信頼境界の模型。実製品の構成証明、エンクレーブ、権限制御の全範囲、識別情報の漏れを評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google Cloud Confidential Space Security](https://docs.cloud.google.com/docs/security/confidential-space)
- [Confidential Containers Attestation Policies](https://confidentialcontainers.org/docs/attestation/policies/)
- [NIST Hardware-Enabled Security](https://csrc.nist.gov/pubs/ir/8320/final)
