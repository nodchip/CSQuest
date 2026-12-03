# 整理した棚の道具を、前と同じ札で試そう

CS2023 の SEC-Coding を扱う。

## 検証の根拠

二つの成功値と、棚番号や数量の条件を満たさない四つの入力を比較する。同じ六例を独立したRustの通常設定とopt-level=2で再確認した。速度や任意のコンパイラや外部コードの正しさは保証しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [The rustc book: Codegen Options](https://doc.rust-lang.org/rustc/codegen-options/index.html)
