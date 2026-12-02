# 短い灯りの合図を取りこぼさないようにしよう

CS2023 の FPL-Event-Driven を扱う。

## 検証の根拠

既存の EventTarget の模型で、途中の点灯と続く点灯に対する定時の読み取りと変化の通知を比較する。四つの送り先に合う合図を試し、遅れて購読すると登録前の点灯が届かないことと、独立した記録から以前の変化を読めることを確かめる。実物の装置、並行処理、通知遅延の測定は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG DOM Events](https://dom.spec.whatwg.org/#events)
- [W3C Pointer Events](https://www.w3.org/TR/pointerevents3/)
- [ROS 2 Topics](https://docs.ros.org/en/rolling/Concepts/Basic/About-Topics.html)
- [Node.js HTTP request event](https://nodejs.org/api/http.html#event-request)
