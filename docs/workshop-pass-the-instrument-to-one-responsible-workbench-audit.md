# 一つの量りを次の係に渡す

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

量りを一つとして管理し、所有の移動後にどちらが操作できるかを確かめる。中断時に返却する規則の有無を比較する。借用の期間中と終了後に使えるか、所有を移した後に誰が返すかを確認する。強制終了や任意の所有権実装は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 資源と所有の固定例 | 直接 | C++の一意な所有を移す例と、例外時の範囲の後片づけを確認した。 |

一つの道具の固定例。一般の所有権管理、C++コードの記述、実際の破損、強制停止後の後片づけとシステム全体の保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft unique_ptr](https://eel.is/c++draft/unique.ptr)
- [C++ draft scoped lock](https://eel.is/c++draft/thread.lock.scoped)
