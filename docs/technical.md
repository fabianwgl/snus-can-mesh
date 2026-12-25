# Technical details

All sizes are in mm and describe the 3D design in this repository. The real can on the photos in the README differs from it.

## Hardware

| Part | Detail | Size | Source of the size |
|---|---|---|---|
| Radio board | [Heltec WiFi LoRa 32 V3](https://heltec.org/project/wifi-lora-32-v3): ESP32-S3, SX1262 LoRa radio, 0.96 inch OLED with 128 x 64 pixels, USB-C, battery charger. **Without pin strips.** | 52.3 x 25.4 x 10.9 | Heltec CAD file and a photo |
| Battery | Lithium cell 802540, 3.7 V, 800 mAh, 2.96 Wh, plug with 1.25 mm pitch | 40 x 25 x 8 | print on the cell |
| Antenna | Stub antenna with SMA socket and about 10 cm of cable to the board's IPEX socket | about 50 long | photo |
| Can | Empty Loop can, polypropylene: body, main lid, small lid | Ø 70 x 22 | five photos |
| Clear sheet | From clear packaging, between the battery and the screw heads of the board | 40 x 25 x 0.3 | own design |
| Clear pane | From clear packaging, under the window | 32 x 22 x 0.3 | own design |
| Foam pad | Soft, not sticky; leaves the battery room to swell | 36 x 22 x 2 | own design |
| Foam tape | Double-sided, two strips under the battery | 24 x 12 x 1 | own design |
| Stop strips | The same tape with its paper left on, two pieces under the pane | 16 x 2.5 x 1 | own design |
| Cork block | From a wine cork; takes the push of the USB plug | 12 x 12 x 13 | own design |

The board and the antenna exist for several radio bands. Buy the band that is allowed in your region, the same for both.

Tools: sharp knife, ruler, drill with a 6.5 mm bit or a step bit, fine sandpaper, small spanner, thin clear tape.

## Height budget

| Layer | Height | Sum |
|---|---|---|
| Floor of the can | 1.2 | 1.2 |
| Foam tape | 1.0 | 2.2 |
| Battery | 8.0 | 10.2 |
| Clear sheet | 0.3 | 10.5 |
| Foam pad | 2.0 | 12.5 |
| Circuit board | 1.6 | 14.1 |
| Screen, above the board | 5.2 | 19.3 |
| Wi-Fi spring, above the board | 5.7 | 19.8 |
| Underside of the small lid (22.0 - 1.2) | | 20.8 |

That leaves 1.5 mm above the screen and 1.0 mm above the Wi-Fi spring. With the 6.6 mm spring of Heltec's CAD file only 0.1 mm is left.

## The seven cuts

| # | Where | Size |
|---|---|---|
| 1 | Main lid, flat layer in the middle | Ø 58 |
| 2 | Main lid, gap in the thin ring, from below, USB side | 27 wide |
| 3 | Main lid, upper part of the USB notch | 13 wide, up to 19.4 above the table |
| 4 | Body, lower part of the USB notch | 13 wide, from 12.2 above the table |
| 5 | Body, antenna hole, a quarter turn clockwise from the notch seen from above | Ø 6.5, middle 9.2 above the table |
| 6 | Small lid, window; its middle is 1.2 right of and 1.9 above the middle of the lid | 26 x 15 |
| 7 | Small lid, gap in the thin ring, from below, on the side of the L | 27 wide |

The two gaps of 27 mm make room for the PRG and RST buttons. The notch fits a plug grip of 12.35 x 6.5; many plugs are thicker.

## Power and firmware

- Load [Meshtastic](https://meshtastic.org/docs/getting-started/) and set your region before you close the can. Always have the antenna on when the board has power.
- Battery socket: plus is on the PRG side. The underside of the board is marked + and −.
- Meshtastic [advises a USB-A to USB-C cable](https://meshtastic.org/docs/hardware/devices/heltec-automation/lora32/?heltec=v3), because charging can fail with USB-C at both ends.
- There is no power switch. With Meshtastic, hold PRG for about four seconds and let go. PRG is under the small lid.
- Charge on a surface that cannot burn.

## What is checked, what is open

Checked in software:

- Body, main lid and small lid are CAD solids that go together without overlap, with all cuts made.
- No two parts share space, and each part can reach its place in the order of the steps.
- A USB-C plug with a grip of 12.35 x 6.5 passes through the notch.

Open:

- Nobody has built exactly this version.
- The can height of 22 mm comes from photos and can be 1 mm off. The diameter and the plastic thickness are assumptions.
- The Wi-Fi spring is 5.7 mm on a photo and 6.6 mm in the CAD file. Measure yours.
- Not tested: heat while charging, radio range, how well the parts hold when the can is shaken, and whether your foam tape sticks to polypropylene.

## Files

| Where | What |
|---|---|
| `page/dims.js` | Every size. CAD, 3D model, drawings, fit check and template read it. |
| `page/project.js` | Texts of parts and steps, what is checked and what is open |
| `page/model.js`, `bought.js`, `parts.js` | The 3D model |
| `page/can.js` | Meshes of the can, written by `cad/can.py` |
| `page/drawings.js` | Fit check and cut drawings |
| `page/viewer.js`, `index.html` | Behaviour and look of the page |
| `cad/can.py` | The can and its cuts as [CadQuery](https://github.com/CadQuery/cadquery) solids, with checks |
| `cad/template.py` | Draws the cutting template, A5 at 300 dpi |
| `tools/capture.py` | Records the GIFs and pictures of the README from the page |

After a change in `page/dims.js`, with [uv](https://docs.astral.sh/uv/), Google Chrome and ffmpeg installed:

```sh
uv run cad/can.py
uv run cad/template.py
uv run tools/capture.py
```

Some numbers inside the texts of `page/project.js`, `page/index.html` and these documents are written by hand. Compare them after a change.
