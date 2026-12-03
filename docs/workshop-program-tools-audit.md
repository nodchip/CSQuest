# 一枚の巻物から計算と説明書を作る

受け取る巻物の種類と渡す道具を変え、既存の式の評価器・型検査器・バイトコード実行器の出力を確かめる。元の帯と定数をまとめた版を同じ値で動かして結果と長さを比べる。自分でプログラムを書く力や任意の変換を証明する力は評価しない。

CS2023 の FPL-Abstraction、FPL-Translation、FPL-Semantics を扱う。抽象構文木をインタプリタ・コンパイラ・型検査器・説明書生成器に渡し、表現の伝送と定数畳み込みの手順を試す。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 四台の道具 | 同じ関数定義を使い、値、バイトコード、型診断、宣言から作る説明書を比較 | LLVM Kaleidoscope、TypeDoc、固定の実行器と検査器 |
| 三種類の目的 | 木の走査、VMで命令の実行、JSONをUTF-8にして送り構造を復元 | 固定VMとシリアライズの往復、JVMS 2.1・2.11 |
| 書き換えと検査 | 環境を使う型検査の失敗例、定数を子の側からまとめる手順、前後の計算 | LLVM Kaleidoscope 第4章、固定のAST変換と三入力の実行 |

四台の道具は小さな言語規則と一引数の固定例を扱う。プログラムを書く代わりに、木を処理する動作を選んで順序を組み、実際の出力を確認する。任意のコードによる実装、任意の式の最適化の証明、実用のVMや転送形式は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LLVM Kaleidoscope Implementing a Parser and AST](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html)
- [LLVM Kaleidoscope Adding JIT and Optimizer Support](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl04.html)
- [TypeDoc documentation](https://typedoc.org/)
- [Java Virtual Machine Specification Chapter 2](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html)
