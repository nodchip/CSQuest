# 二つの仕事部屋の道具が分かれました

CS2023 の AR-Security を扱う。計算機を使う部屋の内側と外側で記憶や操作の範囲を決め、どこまで共有できるか確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二段の変換と許可 | 直接 | Pythonで同じ仮想番号4がゲストA・Bの物理番号1を通り、各H12・H29に届くこと、Bの書込みとAの未割当ての読みが拒否されることを照合。 |
| 機能表示と隔離の証拠 | 代替 | Windows APIで現在の実行環境にSLATとファームウェア仮想化が公開されていないことを確認した。実際の機器の能力判定には使用せず、ゲスト・監督役・装置の運用条件を固定選択で調べる。 |

二つのゲストの地図と権限の固定模型。実機の仮想化支援、VMMの実運用・性能、装置からの直接アクセス実行、隔離への攻撃や再現は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Hyper-V Architecture](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/architecture)
- [Linux KVM x86 MMU](https://docs.kernel.org/virt/kvm/x86/mmu.html)
- [Windows IsProcessorFeaturePresent](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-isprocessorfeaturepresent)
