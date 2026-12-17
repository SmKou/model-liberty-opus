# Five Turns of the Cup

A small browser game about living in Shahr-i Sokhta, a Bronze Age city in what is now south-eastern Iran, around 2600 BCE. You live the same year through four people:

- **Odru** cuts and drills lapis lazuli (a cutting puzzle and a steady-hand game)
- **Tamakh** holds the storehouse seal (rationing, and a small mystery)
- **Ikkesh** walks with donkeys (route planning and trade)
- **Pelu** paints a cup with five pictures, then spins it

There is also a board game of twenty spaces, and a trench that shows what an archaeologist might find of each life. Odru, Tamakh and Ikkesh should take about ten minutes each, Pelu and the board game about five.

## Accuracy

This is fiction. The city and the finds it is built on are real, but every person, name, conversation and number is invented, and finds from different centuries are put into one year. Notes in the game mark what was found, what is a reasoned guess and what was made up. Sources are listed on the "What is real?" page. No archaeologist has reviewed it.

## Run it

Open `index.html` in a browser. There is no build step and nothing to install.

## Put it on GitHub Pages

1. Push this folder to a GitHub repository, with `index.html` at the top level.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then your branch and `/ (root)`.

All paths are relative, so it works at `username.github.io/repository/`. Progress is saved in the player's own browser.

## Files

| File | What it does |
| --- | --- |
| `js/art.js` | All drawing, including the goat, the cup and the scenes |
| `js/core.js` | Saving, scenes, choices and stats |
| `js/odru.js`, `js/tamakh.js`, `js/ikkesh.js`, `js/pelu.js` | One life each |
| `js/twenty.js` | The board game |
| `js/main.js` | Title, city, trench and "What is real?" pages |

The typeface is Alegreya Sans by Juan Pablo del Peral, under the SIL Open Font License (`fonts/OFL.txt`).
