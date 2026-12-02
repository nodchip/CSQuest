# 近くの港を、場所の確かさに合わせて探そう

CS2023 の SPD-Mobile を扱う。

## 検証の根拠

- 許可なし、粗い測位、40m・誤差20m、200m・誤差25mを試す。誤差の目安が100m以内で距離と誤差の和が120m以内なら一港を提案する。
- 東西の港の識別子を切り替えて時刻を取得する。途絶時は西の前日の写しを使う。座標や移動履歴は問い合わせに含めない。
- Kotlin/JVM 2.3.20 で、権限なし→手動、おおよそ→広い候補、距離40m・精度20m→一つを提案、距離200m・精度25m→近隣の候補の４件を照合。（変更前のコンパイル試験）

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Developers Location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions)
