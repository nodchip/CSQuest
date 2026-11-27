# 札の形と、箱の値が変わる規則を調べる

CS2023 の FPL-Formalism を扱う。構文の確認と実行状態を区別し、代入の規則を順につないで、環境・記憶と繰り返しの条件を調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 構文 | 書込み先、代入、式の形を選ぶ | 固定の文法で三枚の札を判定 |
| 代入 | 環境で箱を決め、値を読んで計算してから書く | 選んだ順に実行。他の箱の値は保存 |
| 条件と反復 | 2と1で処理し、0で終了 | 固定の初期値で条件をたどる |

小さな文法、二つの箱、固定の式を扱う。自由な形式規則の記述、任意の言語の実装や証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Smallstep](https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html)
