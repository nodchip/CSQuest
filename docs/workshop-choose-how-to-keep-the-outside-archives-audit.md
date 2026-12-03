# 台帳を置く二つの棚を試そう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 記憶媒体 | 論理番号を同じにして、回転媒体の位置と、フラッシュのページに対応する位置の模型を比べる。 |
| 読取り時間 | 7200 rpm、位置決め8 ms、200 MB/sと、開始0.1 ms、500 MB/sの仮定で、4 KiBと64 MiBを計算し、PythonのFractionで再照合した。 |
| 用途 | 架空の容量と費用で蔵と受付の条件を比較し、待ち時間が合う候補を調べる。 |
| 復元 | 写しを取らずに故障した場合と、新しい数を別の棚へ写してから故障した場合の復元を試す。 |

位置、費用、時間は固定の模型。実機の速度、耐久性、キャッシュの影響、モデルにない故障や自由な評価計画は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Seagate Desktop HDD Product Manual](https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/product-content/barracuda-fam/desktop-hdd/barracuda-7200-14/en-us/docs/100686584aa.pdf)
- [SNIA Solid State Drives](https://www.snia.org/education/what-is-ssd)
- [Micron Solid-State Drives](https://www.micron.com/about/micron-glossary/solid-state-drives)
