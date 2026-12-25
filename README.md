<div align="center">

# 📡 Snus can mesh radio

**An off-grid LoRa messenger inside an empty snus can.**

<img src="media/spin.gif" width="800" alt="3D model of the finished radio turning once around: a coral snus can with a screen in its lid, a stub antenna and a USB-C cable">

`ESP32-S3` · `LoRa SX1262` · `Meshtastic` · `800 mAh` · `7 cuts` · `nothing printed`

### [▶ Open the interactive 3D guide](https://fabianwgl.github.io/snus-can-mesh/page/)

</div>

## The real one

<table>
<tr>
<td align="center"><img src="media/build-closed.png" width="360" alt="Photo of the real can, closed, with the antenna standing on the lid and the board behind a window"></td>
<td align="center"><img src="media/build-open.png" width="360" alt="Photo of the real can, open: the board lies on the battery and its screen says LORA MODE"></td>
</tr>
<tr><td align="center"><b>Closed</b></td><td align="center"><b>Open and running</b></td></tr>
</table>

> The 3D design below differs from this can: antenna on the side, smaller window, clear pane, 802540 battery. **Nobody has built exactly that version yet.**

## Look inside

<div align="center"><img src="media/inside.gif" width="800" alt="The lids come off, then the can is cut open to show board, foam and battery stacked inside"></div>

## All the parts

<div align="center"><img src="media/parts.gif" width="900" alt="The radio comes apart, every part is named, and it goes back together"></div>

## Build it

<div align="center"><img src="media/assembly.gif" width="800" alt="Animation of the ten assembly steps"></div>

<table>
<tr>
<td align="center" width="20%"><img src="media/step01.png" alt="Empty can with both lids lifted"><br><b>1</b> Test radio, measure can</td>
<td align="center" width="20%"><img src="media/step02.png" alt="Main lid with its middle cut out"><br><b>2</b> Cut the main lid</td>
<td align="center" width="20%"><img src="media/step03.png" alt="Can with a notch and a round hole"><br><b>3</b> USB notch, antenna hole</td>
<td align="center" width="20%"><img src="media/step04.png" alt="Small lid with a window"><br><b>4</b> Cut the window</td>
<td align="center" width="20%"><img src="media/step05.png" alt="Clear pane and two strips under the window"><br><b>5</b> Smooth, rinse, add pane</td>
</tr>
<tr>
<td align="center"><img src="media/step06.png" alt="Antenna screwed to the side of the can"><br><b>6</b> Antenna first</td>
<td align="center"><img src="media/step07.png" alt="Battery, foam and cork block in the can"><br><b>7</b> Lay in the battery</td>
<td align="center"><img src="media/step08.png" alt="Board held above the can with both cables connected"><br><b>8</b> Plug in: antenna, then battery</td>
<td align="center"><img src="media/step09.png" alt="Board lying on the battery"><br><b>9</b> Lower the board</td>
<td align="center"><img src="media/step10.png" alt="Closed can with the screen in the window"><br><b>10</b> Close, no force</td>
</tr>
</table>

### ⚠️ Three things that break it

| 📶 Antenna before power | 🔋 Red to **+** | 🔥 Never squeeze the battery |
|---|---|---|
| Sending without an antenna can damage the radio. | Battery plugs have no standard. A reversed one usually kills the board. | Smooth every edge. The lid must close without force. Stop using a swollen or dented cell. |

<div align="center"><img src="media/socket.png" width="560" alt="Board from below: red goes to plus on the PRG side, black to minus on the RST side"></div>

## Cut it

<div align="center"><img src="media/cuts.png" width="800" alt="Drawings of the seven cuts with their sizes in millimetres"></div>

🖨️ **[Cutting template in true size](page/template.png)**: A5, print at 100 %. The 50 mm line on it must measure 50 mm.

## Will it fit?

<div align="center"><img src="media/fit.png" width="800" alt="Side cut through the can: 1.0 mm of air above the Wi-Fi spring and 1.5 mm above the screen in a 22 mm can"></div>

Measure your closed can: **21.3 mm is the minimum, 21.9 mm with the stop strips.** The interactive guide has sliders for your own sizes.

## Interactive 3D guide

**[Open it in the browser](https://fabianwgl.github.io/snus-can-mesh/page/)**: turn it, cut it open, step through the build, check your can.

Or run it yourself. It is the [`page/`](page) folder, no build step:

```sh
git clone https://github.com/fabianwgl/snus-can-mesh.git
cd snus-can-mesh
python3 -m http.server 8000 --bind 127.0.0.1 --directory page
```

Then open <http://localhost:8000>. It needs internet, because three.js and the font come from a CDN.

## Technical details

Parts list, height budget, cut sizes, what is measured and what is assumed, file map: **[docs/technical.md](docs/technical.md)**

---

[MIT licence](LICENSE)

<sub>Hobby project, not connected with or endorsed by Loop, Heltec or Meshtastic. Their names, logos and label designs belong to them and are not covered by the licence. The can is recycled packaging: wash the nicotine dust out first, and keep nicotine products away from children.</sub>
