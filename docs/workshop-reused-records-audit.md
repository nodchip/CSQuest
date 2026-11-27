# 灯りの記録を再利用し、入らない計画を除く

CS2023 の FPL-Logic を扱う。反復で独立した変数を残す時の個数、フィボナッチの再計算と表の保持、費用が上限を超えた枝の安全な除外を比較する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 変数のコピー | 四回分を残した結果に独立した変数8個、一組では2個。過去を保つ必要を検討 | SWI-Prolog findall と term_variables。ゲームでは変数の場所を数える |
| 計算の再利用 | F(5)=5。通常版15・30回、表付き6・6回。表は六つの答えを保持 | SWI-Prolog table/1、固定の既存 fib-tabling の計算結果と照合。二度目も出力が未束縛の場合は同じ表を使う。二度目に既知の答え5を渡すと、SWI-Prolog の既定の変種テーブルでは別の呼出しとなり、処理を7回目まで行うことを確認 |
| 探索を打ち切る | 非負の費用で部分合計が5を超えたら止める。全探索と同じ三解 | SWI-Prolog の同じ枝条件、ゲームの有限の枝探索 |

保持する変数の個数と評価した枝を比較し、メモリのバイト数や実行時間の計測は行わない。任意の Prolog 実装、負の費用、一般のプログラムの枝刈りと停止性は直接評価しない。。ゲームでは二度目も出力を未束縛にして答えを求める

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SWI-Prolog Example 1: tabling for memoizing](https://www.swi-prolog.org/pldoc/man?section=tabling-memoize)
- [SWI-Prolog term_variables/2](https://www.swi-prolog.org/pldoc/man?predicate=term_variables/2)
