# 工房の中の入口を重ね、どこで何を守るか調べる

CS2023 の OS-Protection を扱う。Multicsとx86の保護リングには歴史と目的がある。x86の仮想化やシステム管理の区分、CSME・PSPのような別のハードウェアは通常のCPLの数とは別に扱う。各保護が依存するものを確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 保護リングと仮想化 | 代替 | Multicsの論文とIntelの仕様を確認。保護リング、Intel VMX root/non-root、ゲスト内の権限を資料に基づいて比較する。 |
| CPUの通常の特権外にある機能 | 代替 | IntelのCSMEとAMDのSecure Processorを資料で確認し、SMMや仮想化と区別する。OS・仮想化・起動の保護の範囲を選ぶ。 |

公開資料と固定の選択問題。機種や製品世代によって実装は異なる。起動前の内部動作、実機での隔離の保証、機能全体を自由記述で要約する能力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Schroeder and Saltzer, A Hardware Architecture for Implementing Protection Rings](https://web.mit.edu/saltzer/www/publications/TRs%2BTMs/Multics/TR-123.pdf)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Intel CSME Security Technical White Paper](https://www.intel.com/content/dam/www/public/us/en/security-advisory/documents/intel-csme-security-white-paper.pdf)
- [AMD PRO Security Architecture](https://www.amd.com/content/dam/amd/en/documents/products/processors/technologies/amd-pro-technologies-security-white-paper.pdf)
