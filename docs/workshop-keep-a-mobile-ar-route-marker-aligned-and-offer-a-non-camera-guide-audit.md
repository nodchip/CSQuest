# 振り向いても道しるべが同じ場所を指すようにしよう

CS2023 の SPD-Mobile を扱う。

## 検証の根拠

- 桟橋の世界座標と窓の向きを使い、向きを25°変えた後の位置を透視投影する。窓固定の印と、現地に結びついた印のずれを比較する。
- 暗さで目印を追えなくなった場合と、撮影を許可しない場合で、重ね表示を止める。地図と文字の案内は維持する。カメラや実機の追跡は使わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google ARCore Fundamentals](https://developers.google.com/ar/develop/fundamentals)
