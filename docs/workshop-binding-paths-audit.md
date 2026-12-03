# 作業台の札が読める場所と、数が残る時間を調べる

札を探す順、書く板、作業を繰り返すときの数を変える。巻物のどの行から札が使えるかを例で確かめる。

CS2023 の FPL-Abstraction と FPL-Semantics を扱う。静的・動的な名前の探索、静的ストレージと可視性、局所・非局所・大域の更新を区別し、固定言語の名前解決を順序札で構成する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 名前を探す範囲 | 定義による探索は10、呼び出しの順による探索は1。局所・非局所・大域の更新先を判定 | Python Execution Model、既存のスコープライト |
| 局所変数の寿命 | C11で関数を二回呼んで普通の局所が1、静的局所が1と2。ブロック外で名前が使えないことを確認 | WG14 N1570 §6.2.1・§6.2.4、Clangで実行と構文確認 |
| 静的解析 | 内側の宣言の前後で結びつく行が変わり、使用前に宣言がない場合は診断。型の固定解析は前の依頼で比較 | 名前を宣言行に結びつける固定実装と workshop-program-tools |

C11とPythonの小例で可視性・寿命を照合し、固定言語の解析手順を選んで束縛解決の実装を代替評価する。実言語ごとの前方宣言、初期化順、別モジュール・複数ファイル、任意のソースを扱う解析器実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python Execution Model](https://docs.python.org/3/reference/executionmodel.html#resolution-of-names)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
