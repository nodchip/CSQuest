# 見通せない角で、荷車と歩く人が安全に待てるようにしよう

CS2023 の SPD-SEP/Robotics を扱う。荷車は角の手前で待ち、歩く人も運行の状態を係から確認できるようになりました。

## 検証の根拠

- 角を曲がる前。停止に必要／１m、人が来る場合に取る余裕／１m、角で確認できる距離／1.5m。
- 人が通る場所での点検。狭い時や混雑時／運行を保留し、歩行者の経路を確保する、見え方・路面・故障／状況が変わったときに運行制限や停止が効くか確認、係の役割／人が停止状態を知れ、手動で安全に扱い、異常を報告できる。

固定の模型です。示す距離はこの問題の前提で、実機の運行基準や現場の安全認証には適用できません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
