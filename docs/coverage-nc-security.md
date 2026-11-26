# NC-Security：項目別の対応状況

原典：[CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字 pp.200–201。[既存の調査](nc-security.md)と依頼を照合した。状態は[追跡方法](coverage-status.md)を参照。3 は子項目で追う。

## トピック

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | 脅威、脆弱性、対策の導入 | 検証済み | 書庫の機密性・完全性・可用性、信頼する範囲、脆弱な設定と防御を見分ける。[確認記録](endgame-defensive-review-audit.md) |
| 2 | KA Core | ネットワーク固有の脅威・攻撃 | 部分 | 261〜263 で差し替え、改変、再送の模型。DoS、経路攻撃等と実環境は未評価。 |
| 3a | KA Core | 暗号による対策 | 検証済み | TLS の接続先名の照合、公開鍵署名と共通鍵、暗号化される範囲を扱う。[確認記録](endgame-secure-paths-audit.md) |
| 3b | KA Core | 安全なネットワークの構成 | 検証済み | DNS の出所検証と暗号化、VPN、DMZ、資源ごとのアクセス制御、匿名性の限界を比べる。[確認記録](endgame-secure-paths-audit.md) |
| 3c | KA Core | 監視、侵入検知、ファイアウォール等 | 部分 | 279・280 の接続記録と検知しきい値。DoS 対策や実設定は未評価。 |

## 例示学習成果

| 番号 | 区分 | 内容 | 状態 | 対応例と限界 |
|---|---|---|---|---|
| 1 | KA Core | ネットワーク安全性の脅威モデルを説明 | 検証済み | 自由な説明に代えて、公開窓口と内部の更新窓口で守るもの、信頼範囲、対策を判断する。[確認記録](endgame-defensive-review-audit.md) |
| 2 | KA Core | ネットワーク固有の対策を説明 | 検証済み | 自由な説明に代えて、防御策が守る範囲を選び、適用後の許可・拒否の確認を組み立てる。[確認記録](endgame-secure-paths-audit.md) |
| 3 | KA Core | 事例からネットワーク安全性を分析 | 検証済み | 架空事例の記録から、観測事実と原因の推測を区別し、記録の保全、封じ込め、復旧確認を組み立てる。[確認記録](endgame-defensive-review-audit.md) |
