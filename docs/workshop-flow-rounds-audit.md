# 書いた値が届く先と、あとで必要な値を調べる

CS2023 の FPL-Analysis を扱う。同じループで到達定義を前向き、生存変数を後向きに伝播する。上書き、過去の反復、次に使われる値を区別し、固定点を検査する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 前向き | 初期化と繰返しの二定義が条件へ届く。繰返しは自分の定義を後へ渡す | ゲーム内の有限集合の反復を実行 |
| 後向き | 終了する前にxは必要、出た後には不要。初期化前のxは不要、nは必要 | 後続を合わせて使用と上書きを反映 |
| 固定点 | 最初に条件では初期化だけ、次の巡回で戻りの定義も加える | 同じブロックで forward/backward の順序と結果を比較 |

単一ループで前向きはxのみ、後向きはxとnを追う。一般のデータフロー枠組み、別名や例外経路、自由な解析器実装・証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Carnegie Mellon Dataflow Frameworks](https://www.cs.cmu.edu/~aldrich/courses/17-355-17sp/notes/03-dataflow-frameworks.pdf)
- [Cornell Live Variable Analysis](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes/)
