# 道具が変わっても、同じ仕事を進められるようにする

CS2023 の OS-Virtualization を扱う。仮想化する対象や命令を、利用者から見える形と実行する側の機能に分ける。異なる命令が動くことと、ホストのどこに届いてよいかは別々に確かめる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命令と隔離を選ぶ模型 | 直接 | 既存の模型で異なる命令、読み替えの有無、壁の有無を組み合わせ、実行に失敗、実行して見える、実行して拒否を確認。 |
| 仮想命令の実行 | 直接 | 同じWebAssemblyの41バイトをローカルのWindowsのNode.jsとEdgeに読み込ませ、同じ3つの入力で2、4、9を確認。 |
| 対象と外部機能 | 代替 | 仮想化する対象、使う命令仕様、外部機能、隔離の範囲を選ぶ。 |

実験は同じWindowsのx64環境のNode.jsとEdgeで、CPUやOSの異なる環境までは確認していない。別の命令の模型は固定で、実ハイパーバイザーや任意の機械の互換性・隔離は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [QEMU Emulation](https://www.qemu.org/docs/master/about/emulation.html)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
- [OCI Runtime Specification](https://github.com/opencontainers/runtime-spec/blob/main/config-linux.md)
