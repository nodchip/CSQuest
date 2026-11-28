# 工房の中にも工房を作り、その仕事に使う記憶を用意する

CS2023 の OS-Virtualization を扱う。仮想化できる条件を守っても、ゲストが実際に仕事を進めるにはメモリなどの資源が必要になる。再帰的な仮想化を満たすことと、メモリ不足のため仕事が進まないことを分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二つの仕事に割り当てる枠 | 直接 | 既存のページ模型で各ゲストの2枠で9回・3枠で3回を照合する。 |
| 古典的な仮想化の条件 | 代替 | Popek–Goldberg論文に基づき、同等性・資源制御・効率、機密性ではなく資源や振る舞いに関わる命令の特権、再帰の条件を選ぶ。 |

二枠と三枠の有限模型と古典的なアーキテクチャの十分条件。実装済みのすべてのCPUの必要条件、実際のネスト仮想化の設定、実時間のスラッシングは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Popek and Goldberg, Formal Requirements for Virtualizable Third Generation Architectures](https://doi.org/10.1145/361011.361073)
- [OSTEP Beyond Physical Memory](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf)
