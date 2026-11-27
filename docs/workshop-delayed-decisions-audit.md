# 必要になったときだけ道具を動かす

CS2023 の FPL-Pragmatics を扱う。値を先に作る選択と、手続きを受け取って必要な側だけ実行する選択を比べ、値を必要な分だけ作る列にも適用する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独自の選択 | 値を先に作ると両方を呼ぶ。手続きなら選んだ側だけ | ゲームでJavaScriptの関数を実行し、異常と副作用も照合 |
| 終わりのない列 | 2、3、5個と、必要に応じて列を進める | JavaScriptのジェネレーターから固定数を取得 |

固定の関数と列を扱う。遅延された値を共有する仕組み、あらゆる言語の最適化、自由な制御構成の設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ECMAScript generators](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-generator-objects)
- [Haskell report Expressions](https://www.haskell.org/onlinereport/haskell2010/haskellch3.html)
