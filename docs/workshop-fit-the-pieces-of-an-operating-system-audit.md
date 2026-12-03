# 帳面を読む係の場所を決めよう

CS2023 の OS-Principles を扱う。

## 検証の根拠

部品の組み方と保護境界を区別して比べる。帳面の読取りでは既存モデルを一手ずつ動かし、境界を越えた回数を数える。停止を起こして隣の仕事と読む係の再開を確認し、同じ頼み方を新しい道具に渡せるか試す。実機の性能、故障分離の証明、任意のOS実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Dijkstra The Structure of the THE Multiprogramming System](https://dl.acm.org/doi/10.1145/363095.363143)
- [seL4 Frequently Asked Questions](https://docs.sel4.systems/projects/sel4/frequently-asked-questions)
- [Unikernels Library Operating Systems for the Cloud](https://anil.recoil.org/papers/2013-asplos-mirage.pdf)
- [Linux Kernel Modules](https://docs.kernel.org/kbuild/modules.html)
