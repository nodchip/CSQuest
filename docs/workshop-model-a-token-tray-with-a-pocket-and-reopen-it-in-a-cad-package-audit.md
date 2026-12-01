# 札を置く小物入れにくぼみを作ろう

CS2023 の GIT-Physical を扱う。台には深さの決まったくぼみができ、保存した立体も同じ大きさだと確認できました。

## 検証の根拠

- FreeCAD 1.1.3。40×25×8 mmの土台から、(14,12,4)の半径4 mmの円柱を引く。重なりの深さ４、体積7798.938070170254 mm³。保存した形状が有効で寸法が所定であることを再読込で確認。

実CADの作成済みモデルを使って工程と結果を選びます。任意の形をCADで操作し作成する技能や、現物の寸法は評価しません。

## 操作型での確認

ブラウザー内で単純な立体を計算し、丸い形を足す・取り除く操作を断面で比べる。深さ4 mmをくり抜く場合の体積は7798.94 mm³で、監査済みFreeCADモデルに一致する。深さ8 mmでは底まで穴が通る。再読込は、寸法を保存した型紙の模型を対象にし、4 mmのままの記録と6 mmへ変更した記録を開き、外寸・深さ・底の厚みを照合する。FreeCADをブラウザー内で起動する機能は含めない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [FreeCAD: Scripting Basics](https://github.com/FreeCAD/FreeCAD-documentation/blob/main/wiki/FreeCAD_Scripting_Basics.md)
- [小物入れの元モデル](csquest-token-tray.FCStd)
