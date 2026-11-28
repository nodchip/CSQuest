# 迷路の溝に沿う経路を、CADとCAMの記録で確かめよう

CS2023 の GIT-Physical を扱う。迷路の模型で工具が折れ曲がる溝をたどり、加工の前後で工具を上面より上へ離す順も確かめました。

## 検証の根拠

- FreeCAD 1.1.3。60×40×6 mmの台、深さ2/幅4 mm、半径1 mmの工具模型。溝外体積0 vs 168.7339365891 mm³。11指令の出力、再読込後は単位指定を除いた10命令、座標と送りと終了は一致。

仮想の工作物と保存された経路を評価します。自由にG・Mコードを書く力、実機の段取りや稼働、安全性・製造精度は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [LinuxCNC: G-Code Overview](https://www.linuxcnc.org/docs/html/gcode/overview.html)
- [迷路と検査した経路のFreeCADモデル](csquest-wooden-maze.FCStd)
