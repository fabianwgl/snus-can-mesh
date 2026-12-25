// Every size of the case, in mm. The CAD file, the 3D model, the drawings and the fit check all read this one file.
// x runs to the right, y to the back, z up from the inside floor of the can. The USB port looks left (-x), the antenna
// points to the back (+y). On the board, u runs from its USB end and v across it (+v is the PRG side): x = u + boardX, y = v.
const D = {
  "can": {"RO": 35, "RI": 32.5, "BI": 33.3, "H": 22, "floor": 1.2, "cover": 1.2, "bodyH": 20, "skirt": 5.7, "tray": 6.3, "trayRI": 29, "trayRO": 30, "ledge": 0.7, "topR": 32, "plugR0": 28.2, "plugR1": 28.8, "plugH": 5.2, "thumb": 19, "bumpR": 4.2, "bumpH": 0.85, "ribs": 28, "stickerR": 30.6},
  "board": {"u0": -1.27, "u1": 50.42, "W": 25.4, "t": 1.6, "usbFace": -1.63, "usbTop": 3.33, "usbMid": 1.7, "screen": 5.2, "spring": 5.7, "socket": 3.6, "springU": 11.8, "springV": 7.2, "viewU": 30.11, "viewV": 1.94, "litW": 21.74, "litH": 10.86, "ipexU": 49.11},
  "boardX": -28.93,
  "tape": {"t": 1, "w": 12, "l": 24, "x": [-12, 14]},
  "cell": {"l": 40, "w": 25, "t": 8, "x0": -18.5},
  "shield": {"t": 0.3, "l": 40, "w": 25},
  "pad": {"t": 2, "l": 36, "w": 22, "x0": -15},
  "block": {"l": 12, "w": 12, "z1": 13},
  "pane": {"l": 32, "w": 22, "t": 0.3},
  "stop": {"l": 2.5, "w": 16, "t": 1, "x": [-13.45, 15.75], "y": 1},
  "window": {"l": 26, "w": 15, "x": 1.18, "y": 1.94},
  "notch": {"w": 13, "z0": 11, "z1": 18.2},
  "trim": {"w": 27},
  "hole": {"d": 6.5, "z": 8},
  "plug": {"w": 12.35, "h": 6.5},
  "sma": {"thread": 6.35, "hex": 8, "flange": 2.1, "barrel": 11, "nut": 2.1, "washer": 0.6, "stiff": 5.2},
  "antenna": {"d": 8.8, "l": 40.6, "hex": 6.3, "neck": 2.8},
  "pigtail": 95, "lead": 40, "air": 0.3
};
