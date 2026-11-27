# 二つの仕事を自動にし、失敗しても帳面を守る

CS2023 の FPL-Scripting を扱う。一つの入力から場所の集計と一覧を作る。固有の例外と終了状態、空でも成功する場合、失敗では以前の確定結果が残る順序を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの自動処理 | 場所の合計で橋6と森1、重複なしの一覧で橋と森 | Python の固定例を一時ファイルで実行 |
| 失敗と正常な空 | 入力欠損2、形式不正3、空は0。二つの失敗で前の結果を保持 | Python FileNotFoundError・ValueError、実際の出力を読み直す |
| 出力の切替 | 最後まで検査してから一時結果を作り、成功時だけ指定したファイルへ反映 | Python pathlib の置換と固定の順序 |

用意した二つの仕事を組む代替評価。任意のプログラムのコード記述、一般の例外体系、同時更新・停電時の永続性・社内システムへの配備は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python Errors and Exceptions](https://docs.python.org/3/tutorial/errors.html)
- [Python pathlib](https://docs.python.org/3/library/pathlib.html)
