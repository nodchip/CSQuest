# 数の札と灯の札を、使える台に渡そう

CS2023 の FPL-Types を扱う。

## 検証の根拠

既存の合成的型判定を使って両方の道を比較する。積、和、関数の入口と返事、再帰リストの終わりを、固定の札を変えて動かす。型検査器の作成や型変数の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Harper Practical Foundations for Programming Languages](https://www.cs.cmu.edu/~rwh/pfpl/index.html)
- [Pfenning Recursive Types](https://www.cs.cmu.edu/afs/cs.cmu.edu/Web/People/fp/courses/15312-f04/handouts/13-rectypes.pdf)
