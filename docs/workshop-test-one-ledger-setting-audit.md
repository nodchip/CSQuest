# 帳面を突き合わせる手間を減らそう

CS2023 の SF-Evaluation を扱う。

## 検証の根拠

同じ積み荷の記録を走査と索引で照合し、同じ答えを得る。先に帳面を用意しないと照合できない。規模を切り替え、札を用意した回数と控えを調べた回数を分ける。最後は存在しない注文をあらかじめ見分ける単純な模型で、Bloomフィルターそのものを実装・評価するものではない。既存のPython sqlite3での実測は、SQLite 3.53.4、同じキー範囲の二表で挿入順を逆にし、同じ結合の行数と合計を検証した。データの準備・通信・画面表示は区間外。冷えたキャッシュや任意のデータベース実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SQLite automatic_index](https://sqlite.org/pragma.html#pragma_automatic_index)
- [SQLite EXPLAIN QUERY PLAN](https://sqlite.org/eqp.html)
