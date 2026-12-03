# 倉から必要な数だけ工房へ届けよう

CS2023 の AR-Heterogeneity を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 運ぶ荷 | 65,536件を1,024件ずつに切って足し、合計と転送量を一括方式と比較。 |
| 演算の条件 | 加算と比較整列を実際に動かし、加算専用の模型で受け付ける要求の範囲を確認。 |
| 同期 | 元の札を書き換え、古い控えと新しい控えの合計・個別値を比較。 |

近接・インメモリの費用、物理バス、電力装置の測定や自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Gómez-Luna et al., UPMEM experimental analysis](https://arxiv.org/abs/2105.03814)
- [Samsung HBM-PIM memory architecture](https://news.samsung.com/global/samsung-develops-industrys-first-high-bandwidth-memory-with-ai-processing-power)
