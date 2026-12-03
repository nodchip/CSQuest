# 温室の窓に合う道具をつなごう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 入力と出力 | 七種類の道具を机につなぎ、入力源や出力先になることと送る値を照合する。 |
| 操作の意味 | 同じ位置からaとAが入る模型を使い、指す道具と文字入力の決定を試す。独立したページをEdgeで操作し、KeyA/a、KeyA/A、pointerdown/mouse、aAの表示を再確認した。 |
| 実際の位置 | 48・52度で合図を求め、取っ手が固い場合は開かないことを観察する。 |
| 欠測 | 新しい温度の有無と、前の値で動かす場合、止めて人へ知らせる場合を比べる。 |

固定のブラウザーイベントと温室の模型。実機のセンサー校正、全配列・ドライバー、電気的な測定と自由な装置設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C UI Events KeyboardEvent key Values](https://www.w3.org/TR/uievents-key/)
- [W3C Pointer Events](https://www.w3.org/TR/pointerevents3/)
- [Linux V4L2 Video Inputs and Outputs](https://docs.kernel.org/userspace-api/media/v4l/video.html)
