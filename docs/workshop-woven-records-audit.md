# 記録を付ける仕事を型と名前でしぼる

CS2023 の FPL-Aspect を扱う。AspectJ の実際の指定子で四つのメソッドから一つだけを選び、call と execution を比較する。コンパイル時と読込み時の出力、元ファイルへの影響を確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| パターンと実行 | String を返し String を受ける write で始まる操作だけ。四候補で一つを選ぶ | AspectJ 1.9.24 の execution・within・call をコンパイルして実行 |
| 節目の順 | call、execution、body:writeNote の順。他の三候補は本体のみ | 同じ Java 実行ログを照合 |
| 静的と動的 | コンパイル時・読込み時とも同じ記録になり、読込み時に元の class の SHA-256 が変わらない | AspectJ compile-time と Java -javaagent による load-time weave |

実際の AspectJ でコンパイル・読込み時を検査する。既ロードクラスへの実行中の織り込みは表で概念を区別する。自由な指定子、実行中の再定義の実装、あらゆる実行順は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AspectJ Programming Guide](https://eclipse.dev/aspectj/doc/latest/progguide/progguide.html)
- [AspectJ Load-Time Weaving](https://eclipse.dev/aspectj/doc/latest/devguide/ltw.html)
