# 道の分かれ目を道具の命令にする

CS2023 の FPL-Systems を扱う。条件分岐と反復を制御フローで結び、低水準の分岐先に置き換えて、同じ変数の読み書きと五入力の結果を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 構造と矢印 | 条件、二枝、合流、反復の戻り、終了の順を選ぶ | Clang -O0 の LLVM IR に二つの条件分岐、戻りの無条件分岐を確認 |
| 低水準の飛び先 | 固定の番地を割り当て、各入力を命令順に実行 | 独自の学習用命令の処理。実際のLLVMの番地と区別 |
| データと制御 | n と合計を追い、負・0・1・3・4で0・0・1・4・6 | 同じ制御構造のCをコンパイルして実行 |

固定の反復と整数。全ての実言語の制御フロー、SSA や最適化、自由な低水準コードや図の記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM IR br instruction](https://llvm.org/docs/LangRef.html#br-instruction)
- [Cornell Control Flow](https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/asm-ctrl.html)
