# FPL-Types：実言語の型検査時点の教材評価

2026-11-06 に [CS2023](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の CS Core 学習成果４・５と依頼1041を照合した。判定はどちらも「部分」。

整数１と文字列の加算を条件分岐に置く Rust と Python の固定例について、分岐を通る場合と通らない場合を比較する。Rust はどちらもコンパイルで拒否し、Python は分岐を通る場合に `TypeError`、通らない場合は `done` に到達する。Rust の不受理プログラムを実行したわけではなく、Python の結果は別言語による比較である。[Rust の型](https://doc.rust-lang.org/book/ch03-02-data-types.html)と [Python の TypeError](https://docs.python.org/3/library/exceptions.html#TypeError)を参照した。

`python scripts/check_type_language_examples.py` で rustc 1.99.1 と Python 3.13.15 の４結果を再確認。`tests/language-type-check.test.js` の２テストで４条件の全予想、達成、途中復元を検査し、公開版390px幅でも４条件と振り返りの達成を確認した。画面は固定結果を再現し、コンパイラを起動しない。

検査はこの１種類の不適合と２条件に限る。実際のプログラムの作成、任意の型規則、外部の静的解析、自由な説明や、すべての言語の性質を評価しない。成果５の一般的な説明も未評価である。

## 2026-11-28 の再評価

工房の依頼 `workshop-typing-time` で対象の台帳行を再評価した。操作と判定、評価の範囲は[今回の検証記録](workshop-typing-time-audit.md)を参照。

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。

## 操作と解説の変更

現在の工房では、旅人が台と分かれ道を選んで動かし、止まる時点を確かめる。数の札と文字の札を入れ替え、返された灯りの数を依頼と照合する。現実の言語名、型や名前のエラー、実際の処理系で照合した例は達成後の解説で扱う。ゲーム内の模型が評価するのは固定条件での比較と判断であり、自由なコードの作成や、任意の言語の性質を判断する能力は対象外。
