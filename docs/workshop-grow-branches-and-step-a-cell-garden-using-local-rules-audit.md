# 枝と小さな庭が育つ三種類の規則を試そう

CS2023 の GIT-Simulation を扱う。枝には文字から描く形と目印へ伸びる形ができ、庭は隣り合う区画から全体の様子が変わりました。

## 検証の根拠

- Lシステム |F|=3^n。空間占有はP→A・Q→B、0.5伸びると到達距離0.5。Life B3/S23、三対象は生・生・空。

各方式の限定した状態を扱います。任意の規則、長期の形の予測、植物種の実測は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Prusinkiewicz and Lindenmayer: The Algorithmic Beauty of Plants](https://algorithmicbotany.org/papers/abop/abop.pdf)
- [Runions et al.: Modeling Trees with a Space Colonization Algorithm](https://algorithmicbotany.org/papers/colonization.egwnp2007.html)
