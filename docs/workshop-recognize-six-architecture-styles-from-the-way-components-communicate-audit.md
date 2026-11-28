# 部品どうしの仕事の渡し方から、どの設計方式か当てよう

CS2023 の SE-Design を扱う。工房は働きの境目と確認する条件を整理しました。

## 検証の根拠

- 受付／画面→規則→記録へと層を通る／層構造、日報／入力を整形し、項目を抽出し、集計する工程を順につなぐ／パイプとフィルター、灯りの表示／入力を受ける役、記録、表示を分ける／MVC。
- クライアントとサーバー／利用側が頼み、提供側が返す／共有の記録と利用する端末、資源を対象にするHTTP APIの例／便ごとのURLを持ち、共通の方法で表現を取得する／資源の名前、表現、同じ方法の意味、マイクロサービスの例／予約と通知を別の仕組みとして運用・更新する／データの責任、障害時の動作、相互の契約。

各方式の関係を示す固定例です。複合型の実装、厳密なREST適合、性能と設計の全面的な評価は行いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft: Architecture styles](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/)
- [Fielding: Architectural Styles and the Design of Network-based Software Architectures](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm)
