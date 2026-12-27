# Actus d'Odyssée VC

Ce dépôt contient les actus du Radar d'Odyssée VC, un jeu pour apprendre le venture capital. L'application lit `actus.json` à l'ouverture.

- `actus.json` : les actus, en français et en anglais, avec le lien vers l'article d'origine.
- `fusionner.js` : ajoute de nouvelles actus et écarte celles qui ne sont pas conformes (`node fusionner.js nouvelles.json`).
- `verifier.js` : le contrôle lancé avant chaque mise à jour (`node verifier.js`).

Les résumés sont rédigés avec l'aide d'une IA à partir d'articles de presse. Ils peuvent contenir des erreurs : l'article lié fait foi. Ce contenu est éducatif et ne constitue pas un conseil en investissement.
