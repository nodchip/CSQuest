# 学院の試験結果を受付番号で受け取ろう

CS2023 の SPD-Interactive を扱う。

## 検証の根拠

- 受付番号が付いた試験を待機・実行・完了へ進め、同じ番号で照会する。完了前は結果を取得できない。
- 旧番号の控えと回数が不足する控えを検出し、合う控えの観測数と理想確率を分けて記録する。

サービス応答の模型。実機・クラウドへの接続・費用や認証は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
