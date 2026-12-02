# 読みかけの帳面を残して新版を出す

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

読み手が参照する帳面を同じ場所で変更した場合と、新規に作って公開した場合を比べる。今の数に一致する条件で比較交換する。原子的な公開方式でも内部の鍵で待ちが起こる模型と、読者が旧版を使う期間を別々に確かめる。一般の寿命管理手法、ロックフリー実装や実機性能は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| C++20の固定実行 | 直接 | 既存の読み手の旧版7と公開後の新版9、整数のCASによる増分2,000を確認した。今回の処理系では原子的なshared_ptrの旧標準APIのis_lock_freeは偽、原子的なintは真だった。 |

固定例と一つの処理系の実行。一般のロックフリー構造、寿命管理、安全な回収、ABAや公平性、任意のコードの作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft atomic shared pointers](https://eel.is/c++draft/util.smartptr.atomic)
- [C++ draft forward progress](https://eel.is/c++draft/intro.progress)
