# 仕事中だけ使うものと、あとから使うものを分ける

CS2023 の AR-Assembly を扱う。コードと静的データの配置を読み、スタックとヒープなどの実行時の領域を区別する。必要な間だけ値が有効であるように扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| オブジェクトと実行時の記憶 | 直接 | Clang23.1.5 -O0、llvm-objdumpでmain=.text、rules=.rdata、fixed_count=.data、zero_count=.bssを表示。mallocした領域で27を作ってfreeしたネイティブプログラムの出力7/20/27を確認。 |
| 寿命による配置判断 | 代替 | 関数内の一時値、実行中に保持する値、割当と解放、再起動後に必要な保存を選択で比較。 |

固定のWindows向けオブジェクトと一例の実行を扱う。最適化、配置アドレス、あらゆるABI、言語ごとの自動管理、実デバッガでの任意の調査や自由設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft PE Format](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format)
- [ISO C Working Draft N2310](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2310.pdf)
