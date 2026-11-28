# 名簿を読む許可を四つの決め方で比べよう

CS2023 の SEC-Foundations を扱う。港は渡す権限を決め、名簿の地区と利用の条件を記録しました。

## 検証の根拠

- 四方式の小さな規則。DAC（裁量）／持ち主が期限付きで読む権限を渡せる、MAC（強制）／中央の区分規則が所有者の共有の判断にも優先、RBAC（役割）／運行係の役を持つ者に日程の更新を許す、ABAC（属性）／依頼者と名簿の地区、時刻、操作が条件に一致する場合に許す。
- この模型で取得する値の回数。直接の権限表／名簿と利用者に対する１照会、役割の表／所属と役割の権限で２照会、属性の規則／依頼者の地区、対象の地区、時刻で３照会。キャッシュなしの想定。

固定の四方針と照会回数を比較します。キャッシュや実装の計測、一般の方式の性能順位、実サービスの構成は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [NIST Guide to Attribute Based Access Control](https://csrc.nist.gov/pubs/sp/800/162/upd2/final)
- [NIST Role Based Access Control](https://csrc.nist.gov/projects/role-based-access-control/faqs)
