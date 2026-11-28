# 見る道具、動かす道具、知らせる道具を選ぶ

CS2023 の AR-IO を扱う。物理的な入力や利用者の操作を値にし、プログラムが判断した結果を出力に渡す。装置の値と、実際に得られた結果を別に確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ブラウザーの入出力を確認 | 直接 | ローカルEdgeの独立したページでキー操作KeyA/a、ShiftでKeyA/A、ポインターmouseの押下、結果aAの表示を取得。テストで生成した入力。 |
| 電子機器を選ぶ | 代替 | カメラ・センサー・画面・モーターの入出力の形式と条件、欠測、指示後に結果を確認する道筋を選ぶ。 |

ブラウザーで生成した入力イベントと固定の温室模型。実センサー、実際のキーボード配列・ドライバー、表示・機械の電気的な計測、自由な装置設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C UI Events KeyboardEvent key Values](https://www.w3.org/TR/uievents-key/)
- [W3C Pointer Events](https://www.w3.org/TR/pointerevents3/)
- [Linux V4L2 Video Inputs and Outputs](https://docs.kernel.org/userspace-api/media/v4l/video.html)
