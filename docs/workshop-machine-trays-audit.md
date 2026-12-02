# 重ねた作業枠を順に片付けよう

CS2023 の FPL-Systems を扱う。

## 検証の根拠

命令、仕事ごとの情報、大域の参照、動的に確保した値を区別する。既存の抽象機械を一命令ずつ進め、フレームが重なってから一つずつ外れ、箱は解放まで別に残ることを確認する。解放した領域の読出しは行わず、任意の ABI や実環境の配置は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Cornell Memory Layout](https://www.cs.cornell.edu/courses/cs3410/2024fa/notes/mem.html)
- [C11 draft N1570 Storage Durations](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
