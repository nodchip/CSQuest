# 窓が開いてから荷札を受け取ろう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 状態と値 | 準備が出るまでデータを取らず、取ると状態が戻り、再読を拒否する。 |
| 回数 | 一・二・三回の読みを比較し、3回目だけで受け取る。 |
| 時間切れ | 三回で一度読み65を得る条件と、四回でも取れず前の123を残す条件を固定のCでも再確認した。 |
| 誰が運ぶか | CPUの確認、CPUが割込みに応じて移す方式、DMAで移して完了を知らせる方式を比べる。 |

擬似の状態とデータの模型。実UART、ドライバー、タイミング、任意のコードを評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microchip USART Data Reception](https://onlinedocs.microchip.com/oxy/GUID-51DDFE08-15B0-47B7-B507-52F360800F5A-en-US-3/GUID-E6B08FAC-3A2F-4C1A-8ACE-6CCA3101723B.html)
- [RISC-V RV32I](https://docs.riscv.org/reference/isa/unpriv/rv32.html)
