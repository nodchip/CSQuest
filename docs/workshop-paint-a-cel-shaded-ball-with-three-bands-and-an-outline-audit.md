# 同じ球を三段階の明暗と輪郭線で描こう

CS2023 の GIT-Shading を扱う。印刷所は立体感を残した三色の球と濃い輪郭を絵札に採用しました。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 球 | の | 画 | 素 | ご | と | に | 照 | 明 | を | 計 | 算 | し |   | C | a | n | v | a | s |   | 2 | D |   | に | 書 | き | 込 | む | 。 | 閾 | 値 |   | 0 | . | 3 | 5 | 、 | 0 | . | 7 | 0 | 、 | 輪 | 郭 | 幅 | 2 | 画 | 素 | 。 | サ | ン | プ | ル | は | 明 | 色 | 、 | 輪 | 郭 | 色 | 、 | 暗 | 色 | 。 |

固定モデルの実装と画像を使い、色分けと輪郭処理を選びます。画素処理を自由にプログラムする力、任意の物体での実装、既存画像から制作工程を特定する力は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [A Non-Photorealistic Lighting Model For Automatic Technical Illustration](https://users.cs.northwestern.edu/~ago820/SIG98/abstract.html)
