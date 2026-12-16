# The Wager

A strategic take on Snakes and Ladders for adults. Bet tokens, set traps, plan your dice and talk your way up a 100-square board. Made for 4–6 players around one shared tablet or laptop (the app accepts 2–6).

**Play:** https://nicholaszanns.github.io/the-wager/

## Goal

Be the first to reach square 100 or beyond. Tokens don't score.

## Each turn

Everyone starts with 5 tokens and a saved "pocket die".

1. **Gate (optional):** pay 2 tokens to set a trap on an empty task square (2–93). One gate per player.
2. **Roll:** the die is cast on the board. Move by the new roll or your pocket die. The one you don't use is your next pocket die.
3. **Adjust (optional):** pay 1 token to move one more or one less.
4. **Act** on the square you land on.

With no tokens, do a free task at the start of your turn to earn 2.

## Squares

| Square | What happens |
|---|---|
| Task (yellow) | One of seven tasks, named on the square. Stake 1–3 tokens, then do the task. Others may bet 1 token on whether you succeed. |
| Swap, Free gate, Steal (purple) | Swap pocket dice, place or move a gate for free, or steal from a rival. |
| Bank bonus (blue) | Collect 2 tokens. |
| Ladder (green or orange) | Pay the toll to climb, or stay. |
| Snake (red) | Pay the bribe to stay, or slide down. |
| Blank | Nothing happens. |

**Steal:** take half of one rival's tokens, rounded down (from 7 you take 3). A rival needs at least 2 tokens.

## Tasks

| Task | What to do | Time |
|---|---|---|
| Estimate | Guess a figure. Agree how close counts, then reveal the answer. | none |
| Rapid list | Name five things on the topic. | 20 s |
| Never say it | The next player asks you questions. Answer without saying any word on the card. | 30 s |
| Mind meld | You and the next player say a word from the category at the same time. If they differ, both say a word that links the two. Match within three tries. | none |
| Tongue twister | Say it three times in a row. Anyone can call a slip. | 20 s |
| Category duel | You and the next player take turns naming items in the category. First to repeat, freeze for 3 seconds or go off-category loses. | none |
| Spot the fake | Four items, one invented. Name the fake, then reveal the answer. | 15 s |

In Mind meld and Category duel the next player takes part, so they can't bet on that task.

**Big ladders (orange):** after paying, name five on a topic chosen by the next player. If you fail, they must name five on the same topic. If they can, you stay and lose the toll. If they can't, you climb.

**Gates:** land on a rival's gate and you either pay them 3 tokens, then play the square as usual, or go back 6.

## Controls

- Tap or click to play.
- On a keyboard: **Enter** presses the highlighted button, **arrow keys** move the highlight, **Esc** closes a window or cancels a gate purchase.
- **Undo** reverses a mistake. Progress is saved on the device.
- **Rules** is the full rulebook. **Quick tour** (top of the Rules window) replays the short introduction, which also appears once at the first new game.
- **Prompts** opens your question decks (see below).

## Install on an iPad

Open the link in Safari, tap **Share → Add to Home Screen**, then open it once while online. After that it works offline.

## Editing the prompts

**In the app:** tap **Prompts** to switch decks, copy the Standard deck and edit the copy, add or delete prompts, and share or import decks (Share copies a deck as text you can paste into a note or message). Decks are saved on the device, so use Share to keep a backup or move a deck to another device. A deck needs at least 5 complete prompts for each task.

**In the file:** the Standard deck is `prompts.js`: 210 prompts (30 for each task), in English and Vietnamese, with about a fifth on linguistics. ◆ marks the more serious ones. The top of the file explains the format of each task's prompts. Keep each line's quotes and comma, or the game may not load.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page layout and styles |
| `game.js` | Board and rules |
| `prompts.js` | Task prompts |
| `sw.js` | Offline support |
| `manifest.webmanifest`, `icon.png` | Home screen name and icon |
| `favicon.svg`, `favicon-32.png`, `favicon-192.png` | Browser tab icon |
