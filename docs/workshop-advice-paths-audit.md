# 道具を使うときの記録を一か所にまとめる

CS2023 の FPL-Aspect を扱う。記録をアスペクトへまとめ、書く操作の実行を節目にする。正常、故障、周囲で実行しない場合を AspectJ の出力と比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 共通の記録 | 書く処理だけ記録。読む処理に追加の出力はない | 実際の AspectJ 1.9.24 と Java 21 |
| 正常・例外・終了 | good では before/returning/finally。broken は before/throwing/finally | 織り込んだ Java の実行ログを照合 |
| 周囲の処理 | blocked は around と refused だけ。good と broken は proceed で内側を実行 | GateAdvice に優先順位を宣言した固定例 |

書くメソッドの実行だけを対象とする固定例。自由な AspectJ 記述、複雑な優先順位、入れ子のアスペクト、実システムの認可は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Eclipse AspectJ Programming Guide](https://eclipse.dev/aspectj/doc/latest/progguide/progguide.html)
