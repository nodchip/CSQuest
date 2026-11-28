# 古い道具を使い続けながら、新しい仕事にも対応する

CS2023 の OS-Purpose を扱う。既存のOS用途、OSの互換性と端点模型を再利用する。Linuxは利用者向けABIに安定性の区分を設けていることを参照し、固定模型で変更を考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 用途による設計 | 代替 | 1103番の認可、準備済み一覧、音声、同時更新に、分散の結果と返事の異なる可用性を加える。 |
| 安定した窓口と改善 | 直接 | 673番で正常・範囲外の旧依頼、新依頼を三つの実装で比較し、古い利用を保つ範囲を確認する。 |

架空のOSの説明で、特定のOSの互換性や実際の負荷を測定しない。並列や非同期、応答が失われる状態の一部を扱う代替で、実装と自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Linux ABI Stability](https://docs.kernel.org/next/admin-guide/abi.html)
- [Linux epoll](https://man7.org/linux/man-pages/man7/epoll.7.html)
- [ALSA PCM](https://www.alsa-project.org/alsa-doc/alsa-lib/pcm.html)
