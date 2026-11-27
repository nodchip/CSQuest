# 地図と台帳を入れる倉庫を整える

CS2023 の DM-NoSQL を扱う。控えを鍵で読む場合と、複数の形式を保管・整理して分析する場合を、固定の置き方で比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 一件と多様な資料 | 番号から少量の値を読む仕事、ファイルを指定する仕事、多数の元資料を整理して分析する仕事を比べる | 既存のキー・バリュー教材と AWS の保存説明 |
| オブジェクト | 同じ末尾と異なる完全な鍵、二つの接頭辞の一致件数2と3を比較 | Amazon S3 の鍵、archiveMatches |
| データレイク | 元の版と加工後の資料を分け、メタデータの目録で検索できる条件と利用の制限を選択 | Amazon S3 データレイクの設計指針 |

固定の保存先の仕事を選ぶ代替評価。実際のサービスの設定、同名の競合、インベントリーの性能、ACL や永続性・一貫性の保証、実運用の安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Amazon S3 オブジェクトの鍵](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html)
- [AWS データレイクの保管場所](https://docs.aws.amazon.com/prescriptive-guidance/latest/defining-bucket-names-data-lakes/welcome.html)
