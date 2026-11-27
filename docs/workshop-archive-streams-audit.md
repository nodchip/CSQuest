# もとの帳面を残して一行を書き足す

CS2023 の FPL-Scripting を扱う。ファイルの名前を入力・追記・置換・診断の先に使い、存在しない入力と保護された既存ファイルを Bash で試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 読込みと追記 | lamp を読んでも保ち、oil を末尾へ足すと二行 | GNU Bash 5.3.20 で一時ファイルと実際の read・cat を使用 |
| 置換 | 同じファイル名を出力へ開き reed だけにする | Bash の >、stdout の固定例を実行 |
| 開く段階の失敗 | 欠けた入力、noclobber で既存を保護。診断を別ファイルで確認 | Bash の終了状態・ファイル内容・標準エラーを照合 |

一時の通常ファイルだけで確認した例。デバイス、権限の詳細、同時書き込み、まれなリダイレクトの順、シェルの自由記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Redirections](https://www.gnu.org/software/bash/manual/html_node/Redirections.html)
