# 工房の入口を一つずつ確かめる

CS2023 の OS-Protection を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 門と窓口 | 職人は奥の戸棚を直接開けず、番が証を確かめて許可された写し一枚を渡す。特権のある機能を決めた入口から頼む模型。 |
| 部屋内外 | 東の部屋の管理役は自室を整えられる。西の部屋と貸し先の変更は別の範囲で、貸し先は建物の係が変更する。 |
| 起動と運用 | 開店前の点検は装置の係が行う。窓口は開店を待ち、貸し出しは別の係に届く。通常の権限の段と別の動作区分との対応は解説で扱う。 |
| 三つの保護 | 部品の出所、使える部屋、読む許しを独立して変え、写しが渡る場合と、止まる場所が変わる場合を試す。 |

保護の範囲を比べる模型。Multics・x86・CSME・AMD Secure Processorの実例は解説と一次資料に置く。起動前の内部動作、隔離の保証や実装、特定機種の性能は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Schroeder and Saltzer, A Hardware Architecture for Implementing Protection Rings](https://web.mit.edu/saltzer/www/publications/TRs%2BTMs/Multics/TR-123.pdf)
- [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html)
- [Intel CSME Security Technical White Paper](https://www.intel.com/content/dam/www/public/us/en/security-advisory/documents/intel-csme-security-white-paper.pdf)
- [AMD PRO Security Architecture](https://www.amd.com/content/dam/amd/en/documents/products/processors/technologies/amd-pro-technologies-security-white-paper.pdf)
