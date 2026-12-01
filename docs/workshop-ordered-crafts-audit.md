# 先に終える仕事と並行できる仕事を見分ける

CS2023 の FPL-Parallel を扱う。共有する記録の読書き、前提、可換性と独立性を二つの作業順で確かめる。検査の選択と繰返しを使い、後の作業が実行される条件を追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 読書きと前提 | 冷やす札を先に並べて材料待ちを観察する。並べ直したあと、留め具の札を最初と最後に置いても作業が終わるか試す | 作業札の順をプレイヤーが組み、依存する作業と独立した作業を実行 |
| 可換と独立 | 加算は最後に5、代入と倍増は8または4。別の材料を使う仕事は順を替えても終えられる | 並べた二つの作業を実行し、帳面に残る数と作業結果を比較 |
| 分岐と繰返し | 品を入れ替え、先頭不合格、後半不合格、二件とも合格の検査を実行する | 選んだ品と停止の決まりに応じて、実行された検査と納品可否を表示 |

最後の状態だけで可換性を検査し、一回ずつの操作と別々の変数を使う。競合する読書きの自由な実装、任意の依存解析、静的に制御依存を求めるアルゴリズムは直接評価しない。

`tests/workshop-experiments.test.js` で順序ごとの結果と検査を確認する。`scripts/workshop-ordered-crafts.playwright.js` は幅390px・1280pxで、並べかけの札の保存、順序変更、検査、達成を検証する。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript Promise.all](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-promise.all)
- [CS2023 FPL Parallel](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
