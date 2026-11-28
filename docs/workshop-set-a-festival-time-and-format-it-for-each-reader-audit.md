# 同じ祭りの時刻を、それぞれの表示で確かめよう

CS2023 の HCI-User を扱う。工房は観察と判断を分け、次に確かめることを決めました。

## 検証の根拠

- 2024-04-03T23:30:00Z を東京とロサンゼルスの IANA 時間帯、ja-JP・en-GB・en-US で表示。Intl.DateTimeFormat を利用する既存の変換を共有し、言語と時間帯は個別に操作。比較表では、日本と英国で月と日の順序を変え、両方の時刻を24時間制で掲載。

既存の日時表示を使う固定の１瞬間、グレゴリオ暦と数字の例です。翻訳精度、他の暦、双方向文字、将来の予定と夏時間の規則は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: Date formats](https://www.w3.org/International/questions/qa-date-format.en)
- [ECMA-402: Intl.DateTimeFormat](https://tc39.es/ecma402/#datetimeformat-objects)
- [CSQuest：遠い村へ時刻を知らせる](coverage-hci-user.md)
