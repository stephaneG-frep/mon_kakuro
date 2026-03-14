# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## FR — Guide du projet

### Lancer le jeu

Le jeu est une application web statique. Il faut obligatoirement le servir via un serveur HTTP local car `fetch()` est bloqué sur le protocole `file://` :

```bash
# Python 3
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

### Structure des fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Squelette HTML : onglets, menus, grille, boutons |
| `script.js` | Toute la logique du jeu (rendu, vérification, navigation) |
| `style.css` | Palette chaude (bruns, oranges, crèmes) via variables CSS |
| `puzzles.json` | Données des puzzles (grilles + solutions) |

### Architecture

Au chargement, `fetch("puzzles.json")` récupère les données, puis `setup()` initialise la navigation, remplit les menus et affiche un plateau aléatoire (`pickRandom()`).

**Cycle de vie d'une partie :**
1. `pickRandom()` → choisit niveau + plateau au hasard → appelle `renderBoard()`
2. `renderBoard()` → construit le `<table>` depuis `data[level][index].grid`
3. `checkSolution()` → compare chaque `<input>` avec `data[level][index].solution`

### Format des données (`puzzles.json`)

```json
{
  "Facile": [
    {
      "name": "Facile 1",
      "grid": [
        ["B", {"down": 12}, {"down": 22}, "B", {"down": 13}],
        [{"across": 16}, "E", "E", {"across": 4, "down": 1}, "E"]
      ],
      "solution": { "1,1": 7, "1,2": 9 }
    }
  ]
}
```

- `"B"` → case noire (bloquée)
- `"E"` → case vide saisissable par le joueur
- `{"across": N, "down": M}` → case indice avec somme horizontale N et/ou verticale M
- `solution` : clés `"ligne,colonne"` (index 0), valeurs = chiffre attendu (1–9)

### Règles Kakuro (pour valider un nouveau plateau)

- Chaque séquence consécutive de cases `"E"` doit être précédée d'une case indice portant la somme.
- Les chiffres 1–9 doivent être distincts au sein de chaque séquence.
- Chaque case `"E"` doit appartenir à exactement une séquence horizontale ET une verticale.
- Vérifier : somme des solutions = valeur de la clue, pas de 0, pas de répétition.

---

## EN — Project Guide

### Running the game

This is a static web app. It must be served over HTTP because `fetch()` is blocked on the `file://` protocol:

```bash
# Python 3
python3 -m http.server 8000
# then open http://localhost:8000
```

### File structure

| File | Role |
|---|---|
| `index.html` | HTML shell: tabs, dropdowns, grid container, buttons |
| `script.js` | All game logic (rendering, validation, navigation) |
| `style.css` | Warm color palette (browns, oranges, creams) via CSS variables |
| `puzzles.json` | Puzzle data (grids + solutions) |

### Architecture

On load, `fetch("puzzles.json")` retrieves the data, then `setup()` initializes navigation, populates the dropdowns and displays a random board (`pickRandom()`).

**Game lifecycle:**
1. `pickRandom()` → picks a random level + board → calls `renderBoard()`
2. `renderBoard()` → builds the `<table>` from `data[level][index].grid`
3. `checkSolution()` → compares each `<input>` against `data[level][index].solution`

### Data format (`puzzles.json`)

```json
{
  "Facile": [
    {
      "name": "Facile 1",
      "grid": [
        ["B", {"down": 12}, {"down": 22}, "B", {"down": 13}],
        [{"across": 16}, "E", "E", {"across": 4, "down": 1}, "E"]
      ],
      "solution": { "1,1": 7, "1,2": 9 }
    }
  ]
}
```

- `"B"` → black/blocked cell
- `"E"` → empty cell, player input
- `{"across": N, "down": M}` → clue cell with horizontal sum N and/or vertical sum M
- `solution`: keys are `"row,col"` (0-indexed), values are the expected digit (1–9)

### Kakuro rules (for validating a new puzzle)

- Every consecutive run of `"E"` cells must be preceded by a clue cell carrying the sum.
- Digits 1–9 must be distinct within each run.
- Each `"E"` cell must belong to exactly one across run AND one down run.
- Verify: sum of solution values = clue value, no 0s, no repeats.
