# 三人の帳面仕事の順を整える

CS2023 の PDC-Coordination を扱う。

## 検証の根拠

更新の回数と個人の確定数を別々に記録する。乙が読み取った後で別の人が毎回更新する場合と、乙が先に確定する場合を比較する。固定の入口で優先順と先着順を動かす。一般の完了証明、任意のスケジューラー、作業時間や障害は対象外。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 進行保証と観測 | 直接 | 固定の三回ではA・Cが完了してもBは完了していない。繰り返し得る順と、有限の記録からの結論の違いを確認した。 |

固定の結果と定義の確認。一般のアルゴリズムの進行証明、スケジューラー、障害時の信頼性、処理時間の上限は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft forward progress](https://eel.is/c++draft/intro.progress)
- [Herlihy Wait-free synchronization](https://cs.brown.edu/~mph/Herlihy91/p124-herlihy.pdf)
