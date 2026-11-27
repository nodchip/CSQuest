# 工房の外にある道具を呼び出す

CS2023 の FPL-Pragmatics を扱う。PythonとCの外部呼出しを通して、名前の解決、引数の表現、戻り値、別環境の影響を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 外部の関数 | PythonからCランタイムのstrlenを呼ぶ | ctypes.CDLL、c_char_p、c_size_t を実行 |
| 表現 | ASCIIは4、灯はUTF-8で3、A・ゼロ・Bは最初のゼロで止まり1 | Windowsの実行結果と、ゲームの固定のバイト模型を照合 |
| 環境の変更 | 名前や位置、型と呼出し規約を確認する | 決められた関数と環境を読む代替評価 |

固定のWindows Cランタイムで確認。任意の外部呼出し、別OSでの実行、メモリー所有権を移す呼出しや自由な実装は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python ctypes](https://docs.python.org/3/library/ctypes.html)
- [Microsoft strlen](https://learn.microsoft.com/en-us/cpp/c-runtime-library/reference/strlen-wcslen-mbslen-mbslen-l)
