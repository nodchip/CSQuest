# 仕事全体と一人ずつの進み方を見分けられました

CS2023 の PDC-Coordination を扱う。誰かが進む場合、各人が進む場合、順番を公平にする場合を区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 進行保証と観測 | 直接 | 固定の三回ではA・Cが完了してもBは完了していない。繰り返し得る順と、有限の記録からの結論の違いを確認した。 |

固定の結果と定義の確認。一般のアルゴリズムの進行証明、スケジューラー、障害時の信頼性、処理時間の上限は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [C++ draft forward progress](https://eel.is/c++draft/intro.progress)
- [Herlihy Wait-free synchronization](https://cs.brown.edu/~mph/Herlihy91/p124-herlihy.pdf)
