# 普段の控えをまとめ、急ぐ知らせを先に送ろう

CS2023 の SPD-Mobile を扱う。

## 検証の根拠

- 十件に対し開始費用3mJと一件0.1mJを用いる。一件、五件、十件ずつの送信で31・7・4mJを照合する。
- 一秒周期の同じ束に急報を入れる場合、0.05秒で発生した急報の待ちは0.97秒。急報を別経路にすると、発生の早い場合も遅い場合も模型では0.12秒。実機、電池寿命、実時間保証は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
