# 仕事場に合うからくりを選ぼう

CS2023 の SPD-Robot を扱う。

## 検証の根拠

- 腕の届く範囲、持ち上げられる重さ、荷車の移動範囲、読み取り器の役割から、実行した仕事の成否を求める。腕で棚に札を届けようとすると届かない。
- 床ごとの減速と進み始めの速さから、停止までに進んだ距離を刻みごとに加える。乾いた床と滑りやすい床で、二目盛り分の余裕が取れるか比べる。

ゲーム内の減速は架空の模型の値。実機の性能、組み立て、認証や安全性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
