# 届いた灯りを場所ごとに集める

CS2023 の FPL-Functional と FPL-OOP を扱う。準備済みの始めのIDを選んで集計し、JavaScriptとPythonのジェネレータおよび高階の集約、集合と辞書を操作する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 手順 | 準備済みを選んでから同じIDを除き、場所と数をMapへ足す。順を変えた西1と正しい4を照合 | ECMAScript filter・map・reduceとモデル |
| 二つの言語 | 同じ記録をPythonのyield、filter、map、reduceで実行。最初の一件と全件の観測数を照合 | Python Functional Programming HOWTO、固定のPython実行 |
| コレクション | IDのSet、合計のMap、配列と反復子で各情報を保持する | 固定のJavaScript実行 |

固定の集約を組む手順札で、反復子や高階の集約操作の定義と使用を代替評価する。任意のコード作成、並行イテレータ、大きなデータでの実性能は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python Functional Programming HOWTO](https://docs.python.org/3/howto/functional.html)
- [ECMAScript Array.prototype.reduce](https://tc39.es/ecma262/#sec-array.prototype.reduce)
