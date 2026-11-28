# 機密の仕事を分けて運べるようになりました

CS2023 の AR-Security を扱う。内部の共用と保護を把握し、確認できる設定と通常の仕事で計算台を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 保護設定と業務の条件 | 直接 | 機器が更新済み、機密作業を分離、点検を記録し、p95が12 ms以下という条件をPythonで照合した。四つの架空構成で11 msの一案だけが満たす。 |
| 更新・分離・観察の役割 | 代替 | 機種とOSの保護設定、資源の配置、通常入力の結果と性能を何で確認するか選択する。 |

固定の運用方針と架空の通常作業の時間。実プロセッサーの内部状態や攻撃、対策の回避や再現、実機での効果・性能、安全性の証明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Intel Configuring Workloads for Microarchitectural and Side Channel Security](https://www.intel.com/content/www/us/en/developer/articles/technical/software-security-guidance/best-practices/securing-workloads-against-side-channel-methods.html)
- [Intel Platform Security Guidance](https://www.intel.com/content/www/us/en/developer/topic-technology/software-security-guidance/overview.html)
