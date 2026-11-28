# 灯りが応えるまでの時間を足し、いつまでに動くか決めよう

CS2023 の SPD-Embedded を扱う。工房は灯り全体でかかる時間を測り、遅れを減らす場所を決めました。

## 検証の根拠

- 一つの合図の反応時間。読取り／２ms、計算／３ms、出力まで／１〜４ms。
- 用途ごとの締切。模型の停止表示／指定した条件で締切を越えない根拠。越えた時の安全な扱いを考える、温度表示／遅れる頻度や長さ、古い表示だと分かる仕組み、確認の条件／ほかの仕事と重なり、待ちが出る場合を含める。

固定の処理時間の合計と要件を比べます。実機の最悪時間、安全性、期限を守ることの実地保証は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
