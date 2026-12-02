# 二人で数えた荷を帳面に残す

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

二人の写しと帳面を独立に更新して、1件を失う順と2件が残る順を比較する。二人の記録の4組から書き込みを含む3組を数える。書く時だけ鍵を取る場合と、写す前から持つ場合で、二人の局所順を保つ全6通りを実行する。ゲーム内の逐次整合な模型であり、実言語の未定義動作や汎用の競合検出器は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 状態の全列挙と競合検査 | 代替 | PythonでA/Bの局所順を保つ全6通りに対し最後の値が1または2になることを確認。同期情報を含む固定トレースの競合候補は無保護3組、保護0組。 |

固定の順序模型と記録の検査であり、未定義動作を含む実コードは実行しない。汎用の競合検出器、文法、運用中の故障検出や任意のテスト作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft data races](https://eel.is/c++draft/intro.races)
- [Clang ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html)
