# 二人で数える時に落ちた一件を見つけて直せました

CS2023 の PDC-Evaluation を扱う。更新が失われる順を見つけ、同じ場所の競合候補を検査し、修正する範囲を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 状態の全列挙と競合検査 | 代替 | PythonでA/Bの局所順を保つ全6通りに対し最後の値が1または2になることを確認。同期情報を含む固定トレースの競合候補は無保護3組、保護0組。 |

固定の順序模型と記録の検査であり、未定義動作を含む実コードは実行しない。汎用の競合検出器、文法、運用中の故障検出や任意のテスト作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft data races](https://eel.is/c++draft/intro.races)
- [Clang ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html)
