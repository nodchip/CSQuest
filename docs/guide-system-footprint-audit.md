# 遠い工房まで案内の負担を調べる

CS2023 の SEP-Sustainability を扱う。道案内の種類を変え、同じ千件を処理する架空の消費電力量を比較する。現代のサービスでは設備の場所、使い方や地域の条件も調べる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ千件 | 全件の検索41 Wh、索引と必要行のみ23 Wh、まとめて更新し休止16 Whを比較する | 順に検索、通信、保存、待機を足す。架空の測定値。索引作成・保守、通信時間、起動時間は個別に確認が必要 |
| 利用の規模 | 新方式を三千件で48 Whと見積もる線形モデルを選ぶ | 件数に伴う変化を示す仮定。実際の待機や冷却が比例することや利用増加の因果を示さない |
| 仕事と注文 | 移動の変化と、冷暖房、梱包・再配送・返品の増減を比べる | 置き換わる活動を範囲に入れる |
| 合意方式 | 計算量に基づく方式と別の合意方式で行う仕事を比べる | 同じ名前で同じ消費とは見なさず、ネットワーク全体で比較 |
| AI と地域 | 学習と推論、利用件数、電力・冷却・水の所在地、運用する人の条件を確認する | 全体の量と地域別や設備別の変化は別に見る |

固定の値と条件で設計と現代のサービスの影響を説明する選択を評価する。実際の電力や水の測定、ソフトウェアの実装、各システムの妥当な比較、環境・労働の実証や自由な論述は評価範囲外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ITU-T L.1410（2024年）](https://www.itu.int/rec/dologin_pub.asp?id=T-REC-L.1410-202411-I%21%21PDF-E&lang=e&type=items)
- [IEA Energy and AI](https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai)
- [IEA の在宅勤務の事例](https://www.iea.org/reports/energy-efficiency-2020/buildings)
- [ENERGY STAR の暗号資産の合意方式と消費](https://www.energystar.gov/products/data_center_equipment/cryptocurrency)
