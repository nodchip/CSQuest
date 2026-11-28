# 車が通れる幅と、判断する時間と電力を確かめよう

CS2023 の SPD-Robot を扱う。工房は通れる道と短い判断を選び、電池と時間の余裕を点検しました。

## 検証の根拠

- 車と両側の余裕。車の幅／28cm、左右の余裕／各４cm。両方で８cm、道／一方は34cm、もう一方は40cm。
- 判断の時間と予備。18msの計画／測定と合わせて24ms、８msの計画／測定と合わせて14ms、電池と再試験／使う量、通信の遅れ、予備が足りない時の停止を確かめる。

固定寸法と計測値の比較です。実機での安全な余裕、最悪時間、電池や動作は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
