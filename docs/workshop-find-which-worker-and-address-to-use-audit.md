# 西の荷の知らせを新しい窓口へ届ける

CS2023 の PDC-Programs を扱う。

## 検証の根拠

担当名を保ち、移動前後の宛先で配達する。共通の部屋の印では担当を一人に絞れず、個別の机の印と担当の対応を使うと手渡せる。西の係が交代しても担当名は保つ。門番と秤からの入力は西の係の同じ帳面に別の出所として記録する。実環境でのプロセス、スレッド、通信相手の作成や計測は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js worker threads](https://nodejs.org/api/worker_threads.html)
