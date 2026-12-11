# Architecture et direction visuelle

## Structure
- Application React/Vite issue du portfolio fourni; les composants, le contenu, les styles et le worker existants restent la source de vérité.
- Ajouter un composant isolé `MahoragaShimeji` et sa feuille de style locale, puis le monter une seule fois dans `App.jsx`.
- Stocker les sept sprites alpha PNG sous `public/shimeji/` : `walk`, `idle`, `sleep`, `jump`, `angry`, `surprise`, `interact`.
- Aucun backend, stockage distant, canvas ou nouvelle dépendance. Les préférences de visibilité et de taille sont locales au navigateur.

## Direction visuelle
- Réutiliser l’esthétique techno-anime sombre violette/cyan du portfolio et la maquette du Shimeji comme référence directe.
- Le compagnon conserve sa silhouette chibi blanche/noire, sa roue dorée et son sabre; les contrôles sont compacts, translucides et assortis au portfolio.
- Le sprite reste petit (environ 80 px de haut par défaut) et ne masque pas les actions principales.

## Interaction et performances
- Un petit automate à temporisations choisit les états et les destinations; déplacements CSS/DOM, points de suspension temporisés, aucun rendu continu lourd.
- Le wrapper global ne capte pas les clics; seul le sprite et son mini-menu reçoivent les pointeurs. Les interactions du portfolio restent prioritaires.
- Cibles choisies parmi les éléments actuellement visibles; les bords du viewport sont des destinations dédiées. Le glisser-déposer suspend l’autonomie jusqu’au relâchement.
- Réduire/suspendre les temporisations quand l’onglet est masqué, limiter les événements globaux et supprimer les minuteries/observateurs au démontage.
- Respecter `prefers-reduced-motion`; tailles bornées et placement ajusté au viewport mobile.
