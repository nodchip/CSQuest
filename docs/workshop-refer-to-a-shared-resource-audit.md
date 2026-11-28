# 同じ棚を使う二つの道具が、どこから読み続けるか調べる

CS2023 の OS-Principles を扱う。ディスクリプターと、参照している開いたファイルの位置を区別する。確認した実行では同じ参照を複製すると位置を共有し、同じファイルを開き直した参照には別の位置があった。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 資源と実行の状態 | 代替 | 状態を持つプロセスが待つ間の実行、保存先と開いた参照の違いを選ぶ。 |
| ファイルの参照 | 直接 | WindowsのPythonで四文字のファイルを作り、os.open、os.dup、別のos.openで開いてA,B,A,Cを照合する。 |

PythonとWindowsで実行して確認した事例で、実行環境がファイルを開く下の手段を全て示さない。アプリの計算で実行環境が資源を追加で確保する場合もあり、任意のプログラムのシステムコールの網羅的な分類は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OSTEP Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/intro.pdf)
