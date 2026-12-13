# Solitaire

Play Klondike in a desktop or mobile browser. Open `index.html` with the other files in the same folder. No install, build step or internet connection is required.

- Choose **New Game** to draw one or three cards at a time, or to restart the current shuffle.
- Drag a card or a run, or select it and then select the destination. Use Tab and Enter or Space to play with the keyboard.
- Build columns downward in alternating colours. Only Kings can start empty columns.
- Build each suit from Ace to King in the four foundation piles. Double-click or double-tap to send an eligible card there.
- Select the stock to draw. Select the empty stock to recycle the waste as often as you like.
- Press **H** to cycle through hints, **Escape** to deselect and **Ctrl+Z** or **⌘+Z** to undo. Hints show legal moves and do not guarantee a win.
- Once the stock and waste are empty and every card is exposed, select **Finish** to complete the game.

The game saves the current deal, settings and up to 150 undo steps in local browser storage when available. Some browsers restrict storage for files opened directly from disk. For a local server run `python3 -m http.server 3000` in the project folder and visit [localhost](http://localhost:3000).

## Development

`game.js` contains the game rules. `app.js` handles the interface, original SVG card designs, audio and local saves. Run the rules tests with `node --test` using Node.js 20 or newer.

## Licence

The code and artwork are released under the [MIT licence](LICENSE).
