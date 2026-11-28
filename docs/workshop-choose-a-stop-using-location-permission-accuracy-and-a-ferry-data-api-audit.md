# 位置がはっきりしない時は、近くの港を候補から選ぼう

CS2023 の SPD-Mobile を扱う。旅人は位置の許可に合わせて港を選び、使える時刻の案内を受け取りました。

## 検証の根拠

- 位置の許可と距離。許可なし／手動で港を選ぶ、おおよその位置／一つに決めず、広い地区で候補を表示、精度が100m以内の設定で距離40m／許可があり、近さが120m以内なら候補を一つ提案する。
- 案内を読む条件。選んだ港の番号／その港の時刻を受け取る、端末の詳しい位置／港の番号が分かれば、時刻の問い合わせには必要ない、通信がないとき／保存した案内の時点と、最新を読めないことを示す。
- Kotlin/JVM 2.3.20 で、権限なし→手動、おおよそ→広い候補、距離40m・精度20m→一つを提案、距離200m・精度25m→近隣の候補の４件を照合。

架空の距離と精度を使う代替体験です。実際の位置取得、外部地図や遠隔APIの利用、位置の安全性を評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Developers Location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions)
