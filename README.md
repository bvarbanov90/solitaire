# Solitaire

Play Klondike in a desktop or mobile browser. Open `index.html` with the other files in the same folder. No install, build step or internet connection is required.

- Choose **New Game** to draw one or three cards at a time, or to restart the current shuffle.
- Drag a card or a run, or select it and then select the destination. Use Tab and Enter or Space to play with the keyboard.
- Build columns downward in alternating colours. Only Kings can start empty columns.
- Build each suit from Ace to King in the four foundation piles. Double-click or double-tap to send an eligible card there.
- Select the stock to draw. Select the empty stock to recycle the waste as often as you like.
- Press **H** to cycle through hints, **Escape** to deselect and **Ctrl+Z** or **⌘+Z** to undo. Hints show legal moves and do not guarantee a win.
- Once the stock and waste are empty and every card is exposed, select **Finish** to complete the game.

## Settings

Open the gear to customise play. Each option is saved on this device.

- **Ambient music** starts off. Tap the music note to play or pause, or choose *Velvet Dusk* or *Slow Tide* and adjust the volume in Settings. The browser synthesises both tracks offline. After a reload, music resumes on your first click, tap or key press. The speaker toggles card sounds independently.
- **Smart move** sends a double-clicked or double-tapped card to its foundation when possible. Otherwise it moves the card or run to the leftmost legal column. Choose **Suit piles only** to limit this shortcut or **Off** to disable it. Undo works on these moves too.
- **Auto-finish** is optional. It starts the final sequence when the stock and waste are empty and all remaining cards are face up. Press Escape to stop the sequence.
- **Card animations** follow the system reduced-motion preference by default. Choose **On** or **Off** to override it for dealing, moving, turning over cards and celebrating a win.

The game saves the current deal, settings and up to 150 undo steps in local browser storage when available. Some browsers restrict storage for files opened directly from disk. For a local server run `python3 -m http.server 3000` in the project folder and visit [localhost](http://localhost:3000).

## Development

`game.js` contains the game rules. `app.js` handles the interface, original SVG card designs, animations and local saves. `audio.js` generates music and effects with the Web Audio API. Run the rules tests with `node --test` using Node.js 20 or newer.

## Licence

The code, artwork and music are released under the [MIT licence](LICENSE).
