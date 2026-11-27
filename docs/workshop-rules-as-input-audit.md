# 条件を渡して選び、手本から決まりを探す

CS2023 の FPL-Logic を扱う。高階の述語選別、有限領域の制約、手本から規則を選ぶ帰納を、一つずつ異なる条件と結果で検証する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 高階の選別 | permit は橋と門、lit は橋と森。同じ選別の call/2 を使う | SWI-Prolog 10.1.21 呼出しを検証 |
| 有限領域 | 合計5と大小で二組の解を得る。条件ごとの候補絞りとラベル付けを分ける | 既存 finitePropagate を再利用、SWI-Prolog clpfd の全解を照合 |
| 帰納 | 二歩と記憶は手本4件に一致し、手本の外にある A–F で予想が分かれる | 既存 inductive-routes と SWI-Prolog の事実・節で検証 |

有限の固定例。SWI-Prolog の全伝播過程は模型と同一とは限らない。新しい述語の自由記述、汎用の制約ソルバー、帰納の探索アルゴリズムと一般化能力は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog call/N](https://www.swi-prolog.org/pldoc/man?predicate=call/2)
- [SWI-Prolog CLP(FD)](https://www.swi-prolog.org/man/clpfd.html)
- [Oxford Inductive Logic Programming](https://www.cs.ox.ac.uk/files/232/ox_working_papers2.pdf)
