# 帳面を一人ずつ使い、加算が消えないようにする

CS2023 の AR-Performance-Energy を扱う。共有した数を正しく更新するには、読む・変更する・書く間に他の作業が何をできるかを決める。不可分な操作と必要な範囲だけのロックを検討する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 四つの作業が更新する | 直接 | WindowsのClang 23.1.5 Cで、4スレッド各10,000回、原子的加算とCASのロックでそれぞれ40,000。x86-64 asmにlock incl、lock cmpxchglを確認。 |
| 競合の扱い | 代替 | 読み・加算・書込みの別操作、CASでの取得と解放、短い保護、個別の数を集計する方法を選択。 |

固定のCPUのアトミック命令と二種類の集計。全てのメモリ順序、ハードウェアの整合性実装、待ち・ロックの公平性や性能、自由な実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel 64 and IA-32 Instruction Set Reference](https://www.intel.com/content/dam/www/public/us/en/documents/manuals/64-ia-32-architectures-software-developer-vol-2a-manual.pdf)
- [Linux Kernel Lock Types](https://docs.kernel.org/locking/locktypes.html)
