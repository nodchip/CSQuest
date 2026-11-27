# 呼んだ仕事の続きに戻る目印を追う

CS2023 の FPL-Run-Time を扱う。Cの実際のネイティブ呼び出しと、静的リンクのある教示用言語の変数探索・クロージャ寿命を分けて追う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 制御の進み方 | mainからouter、innerへ進み、4をouterへ、6をmainへ返す | ネイティブのClang C11を実行 |
| 枠と機械 | -O0でrbpを保ったWindows x86-64の出力を用い、引数・復帰位置・復帰値の役割を区別 | Microsoft x64 Calling Convention、Intel SDM |
| 外側の環境 | 呼び出しのhelperと、静的リンク先のouter、戻ったあとも残す捕捉値の10を比較 | 固定の静的リンクと環境、前のクロージャの検証 |

一つの呼出規約とフレームポインタを使うコンパイル設定を例にする。フレームを省略できる実装、任意のネイティブ呼出し、再帰や例外巻き戻しの全配置、自由な説明は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft Windows x64 calling convention](https://learn.microsoft.com/en-us/cpp/build/x64-calling-convention)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
