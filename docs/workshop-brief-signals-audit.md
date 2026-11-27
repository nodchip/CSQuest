# 見回りの間に消えた合図を受け取る

CS2023 の FPL-Event-Driven を扱う。同じ信号を決まった時刻に読む手順と、変化を通知する手順で比較する。四種類の外部入力に対して反応を設計し、通知・見回り・記録を選ぶ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 短い変化と続く変化 | 0・2の読み取りと1・2の状態遷移を比較。短い点灯は通知で見える | EventTarget と CustomEvent を実行。時刻は模型の順序 |
| 外からのイベント | 画面・携帯端末・ロボット・サーバーで発生源と反応を区別 | DOM・Pointer Events・ROS 2・Node HTTP 仕様を照合 |
| 通知の条件 | 登録前に送った通知を再生しない。時点の値だけを知るには見回りも使える | Node EventTarget の実行例、ゲームの固定選択 |

時刻の順序を固定した模型。実デバイスのセンサー遅延、通信の配送・再送、自由なプログラムの実装や設計の説明は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WHATWG DOM Events](https://dom.spec.whatwg.org/#events)
- [W3C Pointer Events](https://www.w3.org/TR/pointerevents3/)
- [ROS 2 Topics](https://docs.ros.org/en/rolling/Concepts/Basic/About-Topics.html)
- [Node.js HTTP request event](https://nodejs.org/api/http.html#event-request)
