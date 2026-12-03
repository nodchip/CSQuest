# 作業部屋の中にもう一室つくろう

CS2023 の OS-Virtualization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 帳面の台 | 既存模型で三冊を九回参照し、二枠で9回・三枠で3回取り寄せる。 |
| 管理側の仕事 | 同じ足し算と資源の要求を、全部届ける、必要分だけ届ける、渡さないの三方式で試す。結果、制御、管理人に渡した仕事数を観察する。 |
| 担当する操作 | 普通の計算、資源の割当て、実行状態に依存する返事の扱いを比べる。 |
| 内側の部屋と資源 | 機能の提供で開始できることと、必要な頁を台に残せることを別々に観察する。 |

古典的な十分条件と有限模型を扱う。実際の CPU の必要条件、ネスト仮想化の構成や性能、スラッシングの実測は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Popek and Goldberg, Formal Requirements for Virtualizable Third Generation Architectures](https://doi.org/10.1145/361011.361073)
- [OSTEP Beyond Physical Memory](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf)
