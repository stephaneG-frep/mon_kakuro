// ============================================================
// KAKURO CHALEUREUX — script.js
// Logique du jeu : chargement des données, rendu du plateau,
// vérification de la solution, navigation par onglets.
// ============================================================

// Les données des puzzles sont chargées depuis puzzles.json via fetch().
// La variable `data` est remplie une fois le fichier reçu (voir bas du fichier).
let data = {};

// --- Références aux éléments HTML ---
// On récupère chaque élément une seule fois pour éviter des recherches répétées dans le DOM.
const levelSelect    = document.getElementById("level-select");   // Menu déroulant des niveaux
const boardSelect    = document.getElementById("board-select");   // Menu déroulant des plateaux
const boardContainer = document.getElementById("board-container"); // Zone d'affichage de la grille
const statusEl       = document.getElementById("status");          // Zone de message (résultat)

// ------------------------------------------------------------
// initNav()
// Gère la navigation par onglets (Jouer / Comment jouer).
// data-tab sur chaque bouton indique l'id de la section à afficher.
// ------------------------------------------------------------
function initNav() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      // Retire la classe "active" de tous les boutons, puis l'ajoute au bouton cliqué
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      // Affiche uniquement la section dont l'id correspond au data-tab du bouton
      const target = btn.dataset.tab;
      document.querySelectorAll(".tab-content").forEach(section => {
        section.hidden = section.id !== target;
      });
    });
  });
}

// ------------------------------------------------------------
// fillLevels()
// Remplit le menu déroulant des niveaux à partir des clés de `data`
// (ex. : "Facile", "Moyen", "Difficile").
// ------------------------------------------------------------
function fillLevels() {
  levelSelect.innerHTML = "";
  Object.keys(data).forEach(level => {
    const opt = document.createElement("option");
    opt.value = level;
    opt.textContent = level;
    levelSelect.appendChild(opt);
  });
}

// ------------------------------------------------------------
// fillBoards()
// Remplit le menu déroulant des plateaux selon le niveau sélectionné.
// Chaque option a pour valeur l'index du plateau dans le tableau data[level].
// ------------------------------------------------------------
function fillBoards() {
  const level = levelSelect.value;
  boardSelect.innerHTML = "";
  data[level].forEach((board, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = board.name;
    boardSelect.appendChild(opt);
  });
}

// ------------------------------------------------------------
// renderBoard()
// Construit la grille HTML (<table>) à partir du tableau `grid` du plateau.
// Trois types de cellules possibles :
//   "B"      → case noire opaque (bloquée)
//   "E"      → case vide saisissable (input texte, chiffres 1-9)
//   {object} → case indice avec sommes horizontale (across) et/ou verticale (down)
// Les <input> reçoivent des attributs data-row et data-col pour être retrouvés
// facilement lors de la vérification.
// ------------------------------------------------------------
function renderBoard() {
  boardContainer.innerHTML = "";
  const level = levelSelect.value;
  const boardIndex = parseInt(boardSelect.value, 10);
  const board = data[level][boardIndex];
  if (!board) return;

  const table = document.createElement("table");
  table.className = "kakuro-grid";

  board.grid.forEach((row, r) => {
    const tr = document.createElement("tr");
    row.forEach((cell, c) => {
      const td = document.createElement("td");

      if (cell === "B") {
        // Case noire : aucune interaction possible
        td.classList.add("block");

      } else if (cell === "E") {
        // Case vide : on crée un <input> pour la saisie du joueur
        const input = document.createElement("input");
        input.type = "text";
        input.pattern = "[1-9]";       // Pattern HTML5 (validation côté navigateur)
        input.inputMode = "numeric";   // Clavier numérique sur mobile
        input.maxLength = 1;
        input.className = "cell-input";
        input.dataset.row = r;         // Stocke la position pour la vérification
        input.dataset.col = c;
        // Filtre en temps réel : n'accepte que les chiffres 1 à 9
        input.addEventListener("input", e => {
          e.target.value = e.target.value.replace(/[^1-9]/g, "");
        });
        td.appendChild(input);

      } else if (typeof cell === "object") {
        // Case indice : affiche la somme horizontale (haut-gauche) et verticale (bas-droite)
        // Une valeur nulle ou absente est remplacée par une chaîne vide pour ne rien afficher
        td.classList.add("black");
        const across = cell.across ? cell.across : "";
        const down   = cell.down   ? cell.down   : "";
        td.innerHTML = `<div class='hint'><span class='across'>${across}</span><span class='down'>${down}</span></div>`;
      }

      tr.appendChild(td);
    });
    table.appendChild(tr);
  });

  boardContainer.appendChild(table);
  statusEl.textContent = "";
  statusEl.className = "";
}

// ------------------------------------------------------------
// getInput(r, c)
// Retourne la valeur saisie dans la case à la ligne r, colonne c.
// Retourne "" si la case est introuvable ou vide.
// ------------------------------------------------------------
function getInput(r, c) {
  const input = boardContainer.querySelector(`input[data-row='${r}'][data-col='${c}']`);
  return input ? input.value : "";
}

// ------------------------------------------------------------
// checkSolution()
// Compare chaque case saisie par le joueur avec la solution stockée dans
// board.solution (objet dont les clés sont "ligne,colonne" et les valeurs des chiffres).
// Applique les classes CSS "correct" ou "wrong" sur chaque <input>,
// puis affiche le score dans statusEl.
// ------------------------------------------------------------
function checkSolution() {
  const level = levelSelect.value;
  const board = data[level][parseInt(boardSelect.value, 10)];
  if (!board) return;

  let total = 0;
  let bad   = 0;

  // Remet à zéro les classes de correction précédentes
  boardContainer.querySelectorAll("input").forEach(input => {
    input.classList.remove("wrong", "correct");
  });

  // Parcourt chaque entrée de la solution : clé = "r,c", valeur = chiffre attendu
  Object.entries(board.solution).forEach(([key, value]) => {
    const [rx, cx] = key.split(",").map(Number);
    const actual = getInput(rx, cx);

    // La saisie est correcte si elle correspond exactement à la valeur (en string)
    if (actual === "" || actual !== String(value)) {
      bad += 1;
      const input = boardContainer.querySelector(`input[data-row='${rx}'][data-col='${cx}']`);
      input && input.classList.add("wrong");
    } else {
      const input = boardContainer.querySelector(`input[data-row='${rx}'][data-col='${cx}']`);
      input && input.classList.add("correct");
    }
    total += 1;
  });

  // Affiche le résultat global
  if (bad === 0) {
    statusEl.textContent = "Super ! Le puzzle est résolu avec succès.";
    statusEl.className = "status-msg correct";
  } else {
    statusEl.textContent = `Résultat : ${total - bad}/${total}. Erreurs ou cases vides : ${bad}.`;
    statusEl.className = "status-msg wrong";
  }
}

// ------------------------------------------------------------
// resetBoard()
// Vide toutes les cases saisies et retire les classes de correction.
// ------------------------------------------------------------
function resetBoard() {
  boardContainer.querySelectorAll("input").forEach(input => {
    input.value = "";
    input.classList.remove("wrong", "correct");
  });
  statusEl.textContent = "Plateau réinitialisé.";
  statusEl.className = "";
}

// ------------------------------------------------------------
// pickRandom()
// Choisit aléatoirement un niveau puis un plateau dans ce niveau.
// Utilisé au chargement initial et au clic sur "Nouvelle partie".
// Math.random() retourne un flottant entre 0 (inclus) et 1 (exclus).
// Math.floor() tronque à l'entier inférieur pour obtenir un index valide.
// ------------------------------------------------------------
function pickRandom() {
  const levels      = Object.keys(data);
  const randomLevel = levels[Math.floor(Math.random() * levels.length)];
  levelSelect.value = randomLevel;
  fillBoards();
  const boards      = data[randomLevel];
  boardSelect.value = Math.floor(Math.random() * boards.length);
  renderBoard();
}

// ------------------------------------------------------------
// setup()
// Point d'entrée principal : appelé une fois les données JSON chargées.
// Initialise la navigation, remplit les menus, affiche un plateau aléatoire,
// puis branche tous les écouteurs d'événements.
// ------------------------------------------------------------
function setup() {
  initNav();
  fillLevels();
  pickRandom(); // Plateau aléatoire dès l'ouverture

  // Quand le joueur change de niveau, on recharge la liste des plateaux et on en affiche un
  levelSelect.addEventListener("change", () => {
    fillBoards();
    renderBoard();
  });

  boardSelect.addEventListener("change", renderBoard);
  document.getElementById("new-game").addEventListener("click", pickRandom);
  document.getElementById("check-solution").addEventListener("click", checkSolution);
  document.getElementById("reset-board").addEventListener("click", resetBoard);
}

// ------------------------------------------------------------
// Chargement asynchrone des puzzles (fetch API)
// On utilise fetch() pour lire puzzles.json depuis le serveur.
// .then(res => res.json()) désérialise la réponse en objet JS.
// .then(json => { ... }) reçoit les données et lance setup().
// .catch() gère les erreurs (ex. : ouverture directe en file://).
// Note : fetch() nécessite un serveur HTTP local (ex. : Live Server, python -m http.server).
// ------------------------------------------------------------
fetch("puzzles.json")
  .then(res => res.json())
  .then(json => {
    data = json;
    setup();
  })
  .catch(() => {
    boardContainer.innerHTML = "<p style='color:red'>Erreur : impossible de charger puzzles.json. Lance le jeu depuis un serveur local.</p>";
  });
