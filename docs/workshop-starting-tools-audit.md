# 工房の道具を起動して結果を受け取る

CS2023 の FPL-Run-Time を扱う。Cの小さな道具を例に、OSの起動・ランタイムの初期化・mainの引数・環境・入出力・終了状態を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 起動と初期化 | 実行環境、ランタイム、main、終了状態を順に並べる | WG14 N1570 §5.1.2.2 |
| Cの実行 | Windows上のClang C11の固定実行ファイルで、引数5の設定有無と範囲外9の出力・終了値を確認 | WG14 N1570 §7.21.3・§7.22.4.6、実行した3例 |
| ランタイムの仕事 | 記憶、回収、呼び出し、例外、スレッドやJITをOSと分ける | JVMS §2.5・§2.6・§2.10、既存の工房の教材 |

一つのCランタイムでの起動と実行を確認し、管理された言語のランタイムの例も扱う。Windowsや他OSのローダーの内部、別の処理系の全サービス、自由な説明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
- [Java Virtual Machine Specification Chapter 2](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html)
