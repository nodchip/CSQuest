# 道具の一覧を、指でもマウスでもキーでも選べるようにしよう

CS2023 の GIT-Interaction を扱う。道具と移動先が見分けられ、使う入力に合わせて同じ項目へ進めるようになりました。

## 検証の根拠

- マウスに重ねる動作だけを必須にしない。命令メニューと移動先リンクを区別し、選択時間と誤りを比較する案。

固定案を判断します。一般のメニュー設計、実機の精度や選択時間、すべての支援手段での互換性は測定しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
- [W3C: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
