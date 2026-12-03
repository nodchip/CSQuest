# 港に残る三枚の控えを時刻順に並べよう

CS2023 の SEC-Forensics を扱う。

## 検証の根拠

別々の記録に残る事象と共通の識別子を確認し、Dateで三件の明示されたオフセットを処理する。補正後は一秒ずつ異なる例で、時計のずれによって並びが変わり得ることを確認する。 SQLiteの一時データベースの日時関数でも、01:00:01、01:00:02、01:00:03の順を確認した。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 第17章 Security](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
