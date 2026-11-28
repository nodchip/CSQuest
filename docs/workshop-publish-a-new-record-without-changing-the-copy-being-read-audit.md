# 読む人の版を残しながら、新しい記録を公開できました

CS2023 の PDC-Coordination を扱う。読み手の版を変えずに新しい値を公開し、原子的な操作と進行の保証を分けて考えた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| C++20の固定実行 | 直接 | 既存の読み手の旧版7と公開後の新版9、整数のCASによる増分2,000を確認した。今回の処理系では原子的なshared_ptrの旧標準APIのis_lock_freeは偽、原子的なintは真だった。 |

固定例と一つの処理系の実行。一般のロックフリー構造、寿命管理、安全な回収、ABAや公平性、任意のコードの作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft atomic shared pointers](https://eel.is/c++draft/util.smartptr.atomic)
- [C++ draft forward progress](https://eel.is/c++draft/intro.progress)
