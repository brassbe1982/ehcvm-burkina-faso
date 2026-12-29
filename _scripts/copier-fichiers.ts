// Lancé par Quarto avant chaque rendu (pre-render dans _quarto.yml).
//
// Sous Windows, l'antivirus ou l'indexation ouvre parfois un fichier juste après sa copie.
// Quarto s'arrête alors sur « utimeSync ». Ce script copie les fichiers du site à l'avance et
// recommence si un fichier est occupé ; Quarto les trouve à jour et ne les recopie pas.

const DOSSIERS = ["assets", "data", "essais"];
const A_COPIER = /\.(css|js|woff2|csv|svg|png|jpe?g|md)$|(^|\/)LICENSE$/i;
const ESSAIS_MAX = 40; // 40 x 250 ms = 10 secondes par fichier
const PAUSE = 250;

const sortie = Deno.env.get("QUARTO_PROJECT_OUTPUT_DIR") ?? "_site";
const attendre = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

function* fichiers(dossier: string): Generator<string> {
  for (const e of Deno.readDirSync(dossier)) {
    const chemin = `${dossier}/${e.name}`;
    if (e.isDirectory) yield* fichiers(chemin);
    else if (e.isFile && A_COPIER.test(chemin)) yield chemin;
  }
}

function aJour(source: string, copie: string): boolean {
  try {
    const s = Deno.statSync(source), c = Deno.statSync(copie);
    return s.size === c.size && !!s.mtime && !!c.mtime && c.mtime >= s.mtime;
  } catch {
    return false; // la copie n'existe pas encore
  }
}

let copies = 0;
for (const dossier of DOSSIERS) {
  for (const source of fichiers(dossier)) {
    const copie = `${sortie}/${source}`;
    if (aJour(source, copie)) continue;
    for (let essai = 1;; essai++) {
      try {
        Deno.mkdirSync(copie.slice(0, copie.lastIndexOf("/")), { recursive: true });
        Deno.copyFileSync(source, copie);
        copies++;
        break;
      } catch (erreur) {
        if (essai >= ESSAIS_MAX) {
          console.error(`Fichier occupé par un autre programme : ${copie}`);
          throw erreur;
        }
        await attendre(PAUSE);
      }
    }
  }
}
console.log(`${copies} fichiers copiés dans ${sortie}`);
