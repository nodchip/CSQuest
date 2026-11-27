# 道の重さを数えながら二つの経路をたどる

CS2023 の FPL-Logic を扱う。SWI-Prolog の固定例から、項の単一化・算術・事実追加を見分け、道と重さについて引数を副目標へ渡す。再帰的な関係と算術を同じ問い合わせで実行する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 三つの操作 | = で + の項、is で値5、assertz の後に橋の事実が見つかる | SWI-Prolog 10.1.21 の処理と固定表を照合 |
| 変数と再帰 | 頭部の出発・到着を束縛し、橋・森それぞれを再帰へ渡して前後を足す | SWI-Prolog で同じ二つの規則を実行 |
| 複数の答え | 5、6の順で返り、合計5を指定すると橋だけになる。4に対応する辺の組はない | SWI-Prolog の findall と固定の全経路を比較 |

閉路のない固定のグラフと二つの規則を使用する。Prolog の自由な記述、非基底の算術式、一般の単一化、再帰の停止性を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog Unification](https://www.swi-prolog.org/pldoc/man?predicate=%3D/2)
- [SWI-Prolog Arithmetic](https://www.swi-prolog.org/pldoc/man?predicate=is/2)
- [SWI-Prolog assertz](https://www.swi-prolog.org/pldoc/man?predicate=assertz/1)
