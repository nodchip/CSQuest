# 卓上の模型を作るとき、積む、削る、組み立てる方法を比べよう

CS2023 の HCI-Design を扱う。工房は試した結果を記録し、次の案に引き継ぎました。

## 検証の根拠

- 層を積む／厚さ0.2 mmの層を重ね、高さ8 mmを作ると仮定／単純な高さの計算では40層、削る／広い材から不要な所を取り除く／刃が届く幅や角、出る削りくず、別々の部品を組む／底と縁を作って取り付ける／継ぎ目、組立時の寸法と強さ。
- CADの寸法／模型は幅40 mm、奥行25 mm、高さ8 mm、作るための計画／スライサーの経路や材料・装置に合うかを調べる、実物ができた後／木札が入るか、角や寸法を測り許容差を比べる。

寸法は実際の CAD 文書を再利用します。層は高さ÷層厚の理想例です。実際の印刷、経路生成、材料強度、許容差や製作物の安全は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CSQuest：再読込を検証した FreeCAD 受け皿](csquest-token-tray.FCStd)
- [FreeCAD: Part Design Pocket](https://wiki.freecad.org/PartDesign_Pocket)
