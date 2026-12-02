# 帳面に書いた数と、あとで読む数を追おう

CS2023 の FPL-Analysis を扱う。

## 検証の根拠

既存の有限集合の更新を一巡ずつ実行し、最初の書き込みと、積み直しの書き込みが点検に届く時点を区別する。あとで読む数は最後から伝え、書き直す前の古い数は要らないことを観察する。前向きは積み荷の数だけ、後ろ向きは残りの回数も追う。一般の解析器や証明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Carnegie Mellon Dataflow Frameworks](https://www.cs.cmu.edu/~aldrich/courses/17-355-17sp/notes/03-dataflow-frameworks.pdf)
- [Cornell Live Variable Analysis](https://www.cs.cornell.edu/courses/cs4120/2022sp/notes/)
