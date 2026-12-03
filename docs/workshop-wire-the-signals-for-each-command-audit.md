# 札の番号に合わせて合図の灯りを点けよう

CS2023 の AR-Organization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| デコード | 3ビットを8通り試し、検証済みの7ビットの信号と読み書きの許可を読む。 |
| データパス | 既存の datapathRun の模型で、同じ計算結果5を使うロード、ストア、即値加算を比較する。 |
| 条件分岐 | 分岐の札かどうかと、値が0かどうかを両方変えて次の位置を求める。 |
| 未対応 | 決まっていない番号で書込みを無効にして、皿と棚の元の数を保つ。 |

既存のYoWASP Yosysによる八通りの制御語42、43、57、49、60、00、00、00の検査に基づく。一般のISA、非同期入力、例外や任意の回路設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT 6.004 Building the Beta](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c13/c13s1/)
- [Yosys Formal Verification](https://yosyshq.readthedocs.io/projects/yosys/en/latest/cmd/index_formal.html)
