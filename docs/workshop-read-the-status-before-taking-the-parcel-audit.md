# 準備の合図を読み、品物を受け取る

CS2023 の AR-IO を扱う。CPUが状態を読んで準備を確認し、適切な時だけデータの欄を読む。通知を受け取る仕組みと、データを運ぶ仕組みを区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ソフトウェアによる状態確認 | 直接 | WindowsのCで擬似状態・データのレジスタを実行。準備到達は3回確認、1読取り、65。準備なしは4回、0読取り、旧値123。 |
| 別の転送方式との比較 | 代替 | CPUポーリング、割込みを受けCPUが移す方法、DMA通知の役割を選ぶ。 |

擬似装置の状態とデータの読み書きに限る。実UARTやドライバー、電気的タイミング、ポーリングの性能、自由なプログラム記述を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microchip USART Data Reception](https://onlinedocs.microchip.com/oxy/GUID-51DDFE08-15B0-47B7-B507-52F360800F5A-en-US-3/GUID-E6B08FAC-3A2F-4C1A-8ACE-6CCA3101723B.html)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
