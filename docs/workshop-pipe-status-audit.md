# 巻物の行を次の道具へ渡して数える

CS2023 の FPL-Scripting を扱う。読み込み、実際の外部コマンドによる並べ替えと行数をパイプで接続する。データと診断、各コマンドの終了状態、別々のプロセスを比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| データと診断 | 標準出力だけで2行、標準エラーも合流すると3行。並べ替えは外部 sort、件数は wc | GNU Bash 5.3.20 で固定例を実行 |
| 各段階・全体の終了状態 | 7・0・0 を PIPESTATUS で取得。設定なしは0、pipefail で7 | GNU Bash 5.3.20 の実行結果と照合 |
| プログラムとプロセス | 同じ実行形式の bash を二回起動。BASHPID はそれぞれ異なる | GNU Bash 5.3.20 の実際の識別値を比較 |

固定の前景の Bash パイプ。実際のプロセスのスケジューリング、シグナル、シェルの自由記述、様々な OS 上の実行は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Pipelines](https://www.gnu.org/software/bash/manual/html_node/Pipelines.html)
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html)
