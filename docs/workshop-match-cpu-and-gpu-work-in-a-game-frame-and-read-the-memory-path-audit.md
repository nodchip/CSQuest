# 二つの台で灯集めの絵を仕上げよう

CS2023 の SPD-Game を扱う。遊びの状態を決める仕事と描画の分担を変え、計算、転送、出力のどこに時間を使うか確かめる。

## 検証の根拠

- 二つの仕事を進行係の台だけで行うと15刻。絵を塗る仕事だけを手分けする台へ渡すと、受け渡しを含め9刻になる。両方を手分けする台へ渡した場合は17刻。
- 塗る時間を8から4に短くしても、並行する運搬に12、最後の出力に2かかるため、全体は14刻のまま。絵札を手元に置くと6刻になる。

固定の作業時間と二つの台、描画と転送の重ね合わせを使う。GPUやメモリの実測、同期方法の実装は評価範囲外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
