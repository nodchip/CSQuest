# 回る棚と動かない棚のどちらに記録を置くか

CS2023 の AR-IO を扱う。記憶媒体の構造を知り、準備とデータ転送にかかる時間を分けて比べる。用途で容量・費用・実際のアクセス・復元を調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 物理と読み出し時間 | 直接 | 7200 rpmを典型例として、明示した仮定でPython Fractionの計算。4 KiB HDD/SSD=12.187/0.108 ms、64 MiB=347.711/134.318 ms。装置実測とは区別。 |
| 用途との選択 | 代替 | 仮の費用と必要容量、読取りの大小と待ち時間で判断し、モデルで分からない信頼性や復元を挙げる。 |

一回ずつの読取りを仮定したモデル。価格はゲーム内の例で、実機の速度や耐久性、キャッシュ、装置のばらつき、自由な議論を評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Seagate Desktop HDD Product Manual](https://www.seagate.com/content/dam/seagate/migrated-assets/www-content/product-content/barracuda-fam/desktop-hdd/barracuda-7200-14/en-us/docs/100686584aa.pdf)
- [SNIA Solid State Drives](https://www.snia.org/education/what-is-ssd)
- [Micron Solid-State Drives](https://www.micron.com/about/micron-glossary/solid-state-drives)
