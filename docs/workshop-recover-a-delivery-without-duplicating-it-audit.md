# 返事のない装置を確認して、品を二度送らずに戻す

CS2023 の OS-Devices を扱う。返事を待つ期限と、装置や台帳で実際に仕事が起きたかを区別する。停止、初期化、再試行、結果の照合、記憶の解放を、装置の状態に合わせて行う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 期限を過ぎた四場面 | 直接 | 既存の模型で、完了済み・回復する停止・再失敗・切断を試し、成功二件と失敗報告二件の結果を照合する。 |
| 書込み、停止、再開 | 代替 | 読取りと副作用をもつ追記、依頼番号で照合する結果、返事が遅れるときに記憶を保つ条件を選択する。 |

固定の装置模型で、状態照会や依頼番号を使える環境の判断を評価する。任意の装置を使った実装や検証、回復による実際の結果への影響は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux USB URB](https://docs.kernel.org/driver-api/usb/URB.html)
- [Linux libATA error handling](https://docs.kernel.org/driver-api/libata.html)
