// Everything the page says about parts and steps. Shapes live in model.js and bought.js, sizes in dims.js.
const KIT = 'https://heltec.org/project/wifi-lora-32-v3';
const PROJECT = {
  // id -> [name, what it does, size in mm [x, y, z], how many, where to get it, source of the size]. No size = it bends.
  parts: {
    body: ['Can body', 'Holds everything. Gets a notch for the USB plug and a round hole for the antenna.', [70, 70, 20], 1, 'your empty Loop can', 'five photos of the can'],
    lid: ['Main lid', 'Only its ring is left: the flat layer in the middle is cut out so that the screen can be seen.', [70, 70, 6.3], 1, 'your empty Loop can', 'five photos of the can'],
    top: ['Small lid', 'Closes the case. Its window takes the place of the smeared letters.', [64, 64, 5.2], 1, 'your empty Loop can', 'five photos of the can'],
    pane: ['Clear pane', 'Keeps dust out. Thin clear tape holds it under the window. It ends before the Wi-Fi spring.', [32, 22, .3], 1, 'cut from clear packaging, 0.3 mm', 'own design'],
    stop: ['Stop strips', 'Foam tape with its paper left on, stuck under the pane left and right of the window. They end just above the frame of the screen, so the board cannot jump against the lid.', [2.5, 16, 1], 2, 'the same foam tape', 'own design'],
    heltec: ['Radio board', 'Heltec WiFi LoRa 32 V3 with screen, without the loose pin strips from the kit. Turn “Flip Screen” on if the text is upside down.', [52.3, 25.4, 10.9], 1, KIT, 'Heltec CAD file and kit photo'],
    cell: ['Battery', 'Flat lithium cell, type 802540, 800 mAh. Cells differ by about 5 %, so measure yours.', [40, 25, 8], 1, 'part of the kit', 'print on the cell'],
    lead: ['Battery lead', 'About 40 mm long, with a small 1.25 mm plug.', null, 1, 'part of the battery', ''],
    shield: ['Clear sheet', 'Lies between the battery and the four screw heads under the board.', [40, 25, .3], 1, 'cut from clear packaging, 0.3 mm', 'own design'],
    pad: ['Foam pad', 'Soft, not sticky. The screw heads sink into it, and it leaves the battery room to swell.', [36, 22, 2], 1, 'packing foam, 2 mm', 'own design'],
    block: ['Cork block', 'Fills the space between the wall and the ends of battery and board, so that they stay in place when you push the USB plug in.', [12, 12, 13], 1, 'a wine cork', 'own design'],
    tape: ['Foam tape', 'Double-sided, 1 mm thick, one strip on each side of the bump in the floor. Try it on the can first: some tapes do not stick to polypropylene.', [12, 24, 1], 2, 'any hardware shop', 'own design'],
    sma: ['Antenna socket', 'Goes through the wall from the inside.', [9.2, 18.3, 8], 1, 'part of the kit', 'kit photo'],
    coax: ['Antenna cable', 'About 10 cm long and fixed to the socket. It lies in one loop beside the battery.', null, 1, 'part of the kit', ''],
    washer: ['Washer', 'Sits outside, under the nut.', [9.2, .6, 9.2], 1, 'part of the kit', 'kit photo'],
    nut: ['Nut', 'Clamps the socket to the wall. No glue: the can is polypropylene, and glue does not hold on it.', [9.2, 2.1, 8], 1, 'part of the kit', 'kit photo'],
    antenna: ['Antenna', 'Stub antenna, about 50 mm. It must match the radio band of your region.', [9.2, 49.7, 8.8], 1, 'part of the kit', 'kit photo'],
  },
  // Pairs that touch or sink into each other on purpose: threads, plugs, foam and tape on uneven ground. The lid snaps over a
  // bead of the body; that they do not overlap when closed is checked in cad/can.py.
  fits: [['sma', 'antenna'], ['sma', 'nut'], ['sma', 'washer'], ['sma', 'coax'], ['coax', 'heltec'], ['lead', 'heltec'], ['lead', 'cell'], ['pad', 'heltec'], ['tape', 'body'], ['block', 'heltec'], ['lid', 'body']],
  // view: [turn, height, zoom, middle x, y, z]. Turn -90 looks from the front. The words in {braces} follow the fit check (drawings.js, words).
  steps: [
    { title: 'Test the radio, measure the can', text: 'Load Meshtastic onto the board and try it once, with the antenna on. Leave the loose pin strips from the kit off: soldered pins would press into the battery. Then close the empty can, stand it on a table and measure its height. It needs at least {height}. Lift off both lids and wash out the nicotine dust.', parts: ['body'], view: [-82, 20, 1.12, 5, 0, 32] },
    { title: 'Cut the main lid', text: 'It has a flat layer across its middle. Cut that out along the inside of the thin ring, 58 mm across. The ring stays, because the small lid clicks into it. Then turn the lid over and take a piece of 27 mm out of the ring, up to the flat ledge. This is now the USB side: the two buttons of the board stand there.', parts: [], view: [-76, 40, 1.06, 0, -2, 42] },
    { title: 'Cut the notch and drill the hole', text: 'Put the main lid on the body. On the side where its ring has the gap, mark a box on the wall, 13 mm wide and from {low} to {high} mm above the table. Open the can and cut {cut}. A quarter turn clockwise from the notch, seen from above, drill the 6.5 mm antenna hole, its middle 9.2 mm above the table.', parts: [], view: [-158, 20, 1.12, -4, 0, 26] },
    { title: 'Cut the small lid', text: 'First the window, 26 × 15 mm, between the L and the P. Its middle lies 1.2 mm right of and 1.9 mm above the middle of the lid. Round the corners a little so that they do not tear. Then turn the lid over and take 27 mm out of its thin ring too, on the side of the L, for the same two buttons.', parts: [], view: [-84, 44, 1.22, 0, 0, 58] },
    { title: 'Smooth, rinse, then the pane', text: 'Scrape all edges smooth, rinse off every chip and let the parts dry: nothing sharp may touch the battery. Then lay the clear pane over the window from inside and fix its edges with thin clear tape. {strips}', parts: [], view: [-88, 52, 1.5, 0, 0, 69] },
    { title: 'Fit the antenna first', text: 'Push the socket through the hole from the inside, then add washer and nut outside. Screw the antenna on now: a radio that sends without its antenna can be damaged.', parts: ['sma', 'washer', 'nut', 'antenna'], view: [-30, 38, .96, 0, 18, 9] },
    { title: 'Lay in the battery', text: 'Slide the cork block under the rim, against the wall opposite the USB notch, and shave its outer side until it follows the curve. Stick two strips of foam tape to the floor, one on each side of the bump. Lay the battery down tight against the cork, its wires towards the notch. On top the clear sheet, then the soft foam pad.', parts: ['block', 'tape1', 'tape2', 'cell', 'lead', 'shield', 'pad'], view: [-112, 46, 1.22, 0, 0, 12] },
    { title: 'Connect: antenna, then battery', text: 'Hold the board above the can and click the antenna cable on. Now look at the battery plug: red must go to the plus sign, on the side of the PRG button. If it does not match, stop, because a reversed plug usually kills the board. The board starts as soon as the battery is in: it has no power switch.', parts: ['coax', 'heltec'], view: [-104, 13, 1.32, -1, 0, 27] },
    { title: 'Lower the board', text: 'Lay both cables beside the battery, not under it, and set the board on the foam with its USB socket in the notch. The gold spring is the Wi-Fi antenna: nothing may touch it.', parts: [], view: [-122, 42, 1.25, 0, 3, 12] },
    { title: 'Close the can', text: 'First look: the screen is on, and your phone finds the radio. Click on the main lid, then the small lid with its window over the screen. It must close without force. If it does not, open it again: never press on the battery.', parts: ['lid', 'stop1', 'stop2', 'pane', 'top'], view: [-108, 40, 1.0, 0, 12, 12] },
  ],
  figures: [],
  wiring: { boxes: [], lines: [] },
  checked: [
    'The can and its seven cuts are real CAD solids. Body, main lid and small lid go together without touching where they should not.',
    'No two parts share space, and every part can reach its place in the order shown. Even in a can of 21.3 mm the lids stay clear of the two buttons.',
    'A USB-C plug with a grip of 12.35 × 6.5 mm passes through the notch.',
    'The board outline follows Heltec’s own CAD file. It agrees with a photo of the board to about 0.2 mm; the drawing in the datasheet is 1.5 mm too short.',
    'The plus side of the battery socket was read from the + and − printed on the underside of the board, on a photo. Heltec’s pin map confirms which side is PRG.',
  ],
  open: [
    'A real can exists, but it differs from this design: its antenna stands on top of the lid, its battery is a different one and its window is larger. Nobody has built exactly this version yet.',
    'The height of 22 mm comes from photos, with an error of about 1 mm. The diameter of 70 mm and the thickness of the plastic are assumptions.',
    'The Wi-Fi spring is 5.7 mm tall on the kit photo, but 6.6 mm in Heltec’s CAD file. With 6.6 mm only 0.1 mm of air is left, so measure yours.',
    'Many USB-C plugs have a thicker grip. Measure yours before you cut the notch.',
    'Not tested: heat while charging, how far the radio reaches, and how firmly foam, cork and strips hold the board when you shake the can.',
  ],
  view: [-111, 52, 1.05, -1, 14, 8], apartView: [-50, 15, 1, 4, 30, 58], use: 'Drag to turn it. Lift the lids off or cut the can open to see how everything sits.', secondsPerStep: 5,
};
