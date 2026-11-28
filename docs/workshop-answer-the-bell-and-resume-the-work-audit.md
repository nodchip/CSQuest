# 装置からの知らせに応じ、元の仕事に戻る

CS2023 の AR-Assembly を扱う。装置の仕事の状態を調べる手段、CPUの割込み、OSの完了通知を区別する。原因を処理し、元の作業を再開できる状態を保存する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 機器とCPUの応答 | 代替 | RISC-V Sモードのsepc、scause、SRET及び処理側の状態保存を選択する。 |
| OSイベントの独立試験 | 直接 | Windowsの自動リセットイベントで待ち時間0の258、別計算14、通知後の0、再ポーリングの258を観察。ハードウェア割込みは実行・測定していない。 |

文書化されたSモードの固定の処理とWindowsのイベントを使う。実デバイスとドライバー、割込みの発生・優先度・遅延、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V Supervisor-Level ISA](https://docs.riscv.org/reference/isa/priv/supervisor.html)
- [Microsoft WaitForSingleObject](https://learn.microsoft.com/en-us/windows/win32/api/synchapi/nf-synchapi-waitforsingleobject)
