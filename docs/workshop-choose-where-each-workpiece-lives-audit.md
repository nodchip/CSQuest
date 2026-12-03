# 仕立ての札を必要な間だけ預けよう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 機能と寿命 | 指図、稼働中の記録、作業中の一時値、動的に確保する場所を照合する。書込み先を誤った場合も試す。 |
| オブジェクト | Clang -O0でWindowsのCOFFを生成し、llvm-objdumpでmain、rules、fixed_count、zero_countの節を再確認した。ゲームで初期化の違いを読む。 |
| ライフサイクル | 関数の終了、確保の解放、始め直しを比較し、明示保存した場合のみ始め直したあとも同じ伝票を読む。 |
| 実行結果 | オブジェクトをリンクして実行し、7・20・27と解放を再確認した。ゲームで配置先と答え、確保できない場合も比べる。 |

一種類のCOFFと割当ての例。実際の配置アドレス、最適化、汎用ABI、言語の管理方式、実デバッガによる任意の調査は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft PE Format](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [ISO C Working Draft N2310](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2310.pdf)
