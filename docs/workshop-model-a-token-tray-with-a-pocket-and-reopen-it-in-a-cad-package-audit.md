# 小物入れの立体を作り、くぼみの深さを確認しよう

CS2023 の GIT-Physical を扱う。台には深さの決まったくぼみができ、保存した立体も同じ大きさだと確認できました。

## 検証の根拠

- FreeCAD 1.1.3。40×25×8 mmの土台から、(14,12,4)の半径4 mmの円柱を引く。重なりの深さ４、体積7798.938070170254 mm³。保存した形状が有効で寸法が所定であることを再読込で確認。

実CADの作成済みモデルを使って工程と結果を選びます。任意の形をCADで操作し作成する技能や、現物の寸法は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [FreeCAD: Scripting Basics](https://github.com/FreeCAD/FreeCAD-documentation/blob/main/wiki/FreeCAD_Scripting_Basics.md)
- [小物入れの元モデル](csquest-token-tray.FCStd)
