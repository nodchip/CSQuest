# 道具の札をどの手でも選べるようにしよう

CS2023 の GIT-Interaction を扱う。

## 検証の根拠

- 道具の一覧を開いて項目を移り、閉じる場合と選ぶ場合を分けて試す。行き先の一覧はリンクをたどる経路として別に扱う。
- 同じ指の着点6個を、幅6で隣まで8、幅24で隣まで28の配置に通す。誤りは4件と0件。マウスを想定した別の5点では幅6で2件。実機の計測ではなく、クリックの時刻や個人差は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [W3C: Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
- [W3C: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
