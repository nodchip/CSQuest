# 広場と港の灯りを、別々の倉庫から借りよう

CS2023 の SE-Design を扱う。

## 検証の根拠

対象ごとに在庫を持つ場合と一つの状態を共有する場合を比べる。貸出しの前に条件を検査するかを替えて在庫を計算する。任意のオブジェクトの設計や実際の並行性、永続処理は対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [SE-Design 対応表](coverage-se-design.md)
