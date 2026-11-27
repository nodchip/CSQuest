# 先に終える仕事と並行できる仕事を見分ける

CS2023 の FPL-Parallel を扱う。共有する記録の読書き、前提、可換性と独立性を二つの作業順で確かめる。検査の選択と繰返しを使い、後の作業が実行される条件を追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 読書きと前提 | hot は加熱で書き冷却で読む。留め具は wire・hook だけを使う | 固定のゲームと Node の Promise により前提と独立な作業を実行 |
| 可換と独立 | 加算は最後に5、代入と倍増は8または4。別の記録は両順で同じ結果 | 固定順の数値を実行 |
| 分岐と繰返し | 先頭不合格なら一回で止まる。二件とも合格の場合のみ納品 | 固定ループと実行した検査の比較 |

最後の状態だけで可換性を検査し、一回ずつの操作と別々の変数を使う。競合する読書きの自由な実装、任意の依存解析、静的に制御依存を求めるアルゴリズムは直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
- [CS2023 FPL Parallel](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
