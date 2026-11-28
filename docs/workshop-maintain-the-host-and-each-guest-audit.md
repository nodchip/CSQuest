# 工房の土台も、中で動く仕事場も別々に保守する

CS2023 の OS-SEP を扱う。Linuxの公開と配布条件の変更を辿り、カーネルや他のソフトウェアを提供する側がそれぞれの版を保守する例を扱う。実機を管理するOSとゲスト側の更新を分ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 歴史資料の照合 | 直接 | GNUの1983年の告知とkernel.orgの初期アーカイブ、Linux 0.12の配布条件に関する告知を確かめる。 |
| オープンソースOSの役割 | 代替 | Linuxをホストまたはゲストに使う場面を比べ、それぞれの更新で影響する機能や確認する範囲を選ぶ。 |

歴史資料と架空のホスト・ゲストの更新判断。実機の構成や更新、すべてのライセンスの判断、公開の効果についての一般的な調査と自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Initial Announcement](https://www.gnu.org/gnu/initial-announcement.html)
- [Linux Historic Archives](https://www.kernel.org/pub/linux/kernel/Historic/)
- [Linux 0.12 Release Notes](https://www.kernel.org/pub/linux/kernel/Historic/old-versions/RELNOTES-0.12)
- [Linux Kernel Licensing Rules](https://docs.kernel.org/process/license-rules.html)
