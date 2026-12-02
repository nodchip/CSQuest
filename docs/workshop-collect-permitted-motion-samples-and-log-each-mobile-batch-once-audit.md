# 船の揺れを測り、一つの控えにまとめよう

CS2023 の SPD-Mobile を扱う。

## 検証の根拠

- 許可なし、横に押される強さ、回る速さを試す。拍と向きを記録し、観測間隔に空いた一拍を算出する。
- 通信断で送った束を保留し、連絡が戻ってから同じ番号で再送する。受付には一組だけが残る。実センサーや遠隔の通信は行わない。
- Node v26.13.1 のループバックHTTPの受信側で、架空の測定３件を含む組を同じ識別子で２回受理。最初201、次200、記録は１組３件。別端末・実センサー・外部サーバーは使っていない。（変更前の試験）

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Android Developers Sensors Overview](https://developer.android.com/develop/sensors-and-location/sensors/sensors_overview)
