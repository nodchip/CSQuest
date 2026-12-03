# 鐘に応じて元の仕事に戻ろう

CS2023 の AR-Assembly を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 装置への応対 | 一件と複数件で、毎刻確認、一件ごとの通知、まとめた通知の回数と時刻を比べる。 |
| 元の仕事 | 割込みで示された復帰先と理由、処理側での作業状態の退避を別に扱う。途中の数を退避せずに戻した場合と、復元した場合を試す。 |
| 独立したOS通知 | Windowsの自動リセットイベントを実際に作り、通知前258、別の計算14、通知時0、通知後258を再照合した。ゲームで同じ遷移を一つずつ実行する。 |
| 通知と結果 | 通知だけ、まだ読めない状態、結果を読んだ状態を比較する。 |

RISC-V Sモードの例とWindowsのOSイベントに限定する。実機の割込み、実装の割当や優先度、実機の遅延は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [RISC-V Supervisor-Level ISA](https://docs.riscv.org/reference/isa/priv/supervisor.html)
- [Microsoft WaitForSingleObject](https://learn.microsoft.com/en-us/windows/win32/api/synchapi/nf-synchapi-waitforsingleobject)
