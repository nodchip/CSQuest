# 灯りの札を間を空けずに届けよう

CS2023 の SPD-Embedded を扱う。

## 検証の根拠

- 札を一枚ずつ流す場合と、各持ち場を並行して使う場合の時刻を計算する。初回の遅れと続く札の間隔を区別する。
- 八ビットの符号付き表現に対応する読み替えを試し、番号の古い札と未着の札では灯りを変更しない。

教材の数値と番号で確認する。実機での回路生成や通信速度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
