# 机で考えた道を荷車に教えよう

CS2023 の SPD-Robot を扱う。

## 検証の根拠

- 計測、待ち、計算、出力にかかる時間を合計し、締切と札箱の容量を照合する。動く装置への接続も結果に表示する。同じ仕掛けでも先行する仕事で間に合わなくなる。
- 机の図と、時刻・目盛りの異なる床の知らせを切り替える。目盛りを換算しない場合に棚を通り過ぎる指示が出ることと、古い知らせや欠落した知らせでは停止することを確認する。

条件と時間は架空の模型の値。特定の言語・OSによる期限保証、ROSの実稼働、自由な開発は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
