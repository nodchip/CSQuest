# 別の工房の札読みを借りよう

CS2023 の FPL-Pragmatics を扱う。

## 検証の根拠

道具の名前を引き、終端がある札だけを渡す。固定の三入力を実際に UTF-8 に変換して最初のゼロまで数える。別の工房の道具名を調べ直す。Python と C の実際の照合は既存の記録を参照。任意関数の呼出しと別 OS の実行は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python ctypes](https://docs.python.org/3/library/ctypes.html)
- [Microsoft strlen](https://learn.microsoft.com/en-us/cpp/c-runtime-library/reference/strlen-wcslen-mbslen-mbslen-l)
