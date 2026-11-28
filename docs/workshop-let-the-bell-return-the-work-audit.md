# 鐘を使って、止まっていた仕事を再開する

CS2023 の OS-Principles を扱う。タイマーは制御を戻す機会を、装置は入出力の完了を知らせる。割込みから戻る先や待機解除後の実行はOSが決める。確認だけに時間を使わずに済む一方、通知が集中すると対応の費用が増える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 三刻の装置の模型 | 直接 | 既存の割込みモデルを両方式で動かし、確認回数と別の仕事の進みを3回・0刻、0回・3刻と照合する。 |
| 通知の種類と処理費用 | 代替 | タイマーと入出力の役割、処理ルーチンと待機解除を区別し、通知件数の費用を比較する。 |

刻数と作業量は模型の指定条件。処理の費用には実装や負荷が影響する。実機の割込み遅延、割込み処理ルーチンの実装、任意の装置に合う通知設定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V privileged specification](https://docs.riscv.org/reference/isa/priv/machine.html)
- [Linux NAPI](https://docs.kernel.org/networking/napi.html)
