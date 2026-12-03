# 旅の道具で同じ手順を試そう

CS2023 の OS-Virtualization を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 窓口の仕事 | 機械、命令の実行、見える範囲、サービス、通信路の例を切り替え、どこへ届くかを見る。 |
| 読み替えと範囲 | 既存模型で異なる命令、読み替え、仕切りを組み合わせ、実行不可・箱への許可・拒否を確認。 |
| 同じ部品 | リポジトリにある WebAssembly の部品を独立に読み込み、入力−2・0・4で−3・1・9を返す。Node.js と Edge で同じ実装を検証。 |
| 必要な機能と許し | 読み替え、道具、仕切りを揃え、動作と資源の制限を別に観察する。 |

実験は同じ Windows 上の Node.js と Edge。異なる CPU や OS、実際のエミュレーターや仮想化の隔離・性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [QEMU Emulation](https://www.qemu.org/docs/master/about/emulation.html)
- [WebAssembly Core Specification](https://webassembly.github.io/spec/core/)
- [OCI Runtime Specification](https://github.com/opencontainers/runtime-spec/blob/main/config-linux.md)
