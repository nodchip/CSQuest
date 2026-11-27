# 届け先ごとに違う設定を一回だけ渡す

CS2023 の FPL-Scripting を扱う。Bash で export の有無、子ごとの一回の設定と子の変更、未設定と空を実行し、親から子へ渡す環境を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 環境の受渡し | COLOR を渡し、export しない LOCAL は未設定。コマンド単位の設定は blue | GNU Bash 5.3.20 で二つの子を起動して比較 |
| 子の変更 | 子の green は親の amber に戻らない | Bash 実行値とゲームの模型を照合 |
| 空と未設定 | 空の COLOR と absent を - と :- の代替で区別 | Bash の2つの展開を実行 |

同じ名前を持つ環境変数を Bash で設定する固定例。任意の OS、ログイン／非ログインの初期化、組織の設定や機密の管理は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Environment](https://www.gnu.org/software/bash/manual/html_node/Environment.html)
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html)
