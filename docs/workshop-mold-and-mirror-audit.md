# 豆を増やす道具を作り、札を合わせる

ひな型からできた道具を使い、掛けた結果を比較する。台の受け取り口が変われば必要な札も変わることを調べる。

CS2023 の FPL-Functional と FPL-OOP を扱う。Rustのマクロで関数を生成し、PythonやJavaScriptで実物の操作を調べ、古い情報を使った場合と取り直した場合を比べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ひな型 | Rustのmacro_rules!で名前と定数を指定し、呼んで6・15を確認 | Rust Reference Macros By Example、rustcで実行 |
| 実物からの情報 | Pythonのinspect.signatureでLampとBrightの束縛されたメソッドの引数を照合 | Python inspect、固定のPython実行 |
| 操作の作り直し | JavaScriptで実物の型と関数の引数個数を調べ、引数不足を知らせ、正しい入力では7 | 固定のクラスと反射で得た情報 |

固定のマクロと二種類の実物を調べる。JavaScriptの例で扱う引数は位置が決まった必須のもの。一般のマクロ衛生や型情報、利用者が指定した任意のコードの生成・実行は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Rust Reference Macros By Example](https://doc.rust-lang.org/reference/macros-by-example.html)
- [Python inspect.Signature](https://docs.python.org/3/library/inspect.html#inspect.signature)

配信用ビルドでは JavaScript のクラス名が短縮されるため、この模型ではクラスに明示した種類を調べる。引数の数は引き続き実際のメソッドから取得する。
