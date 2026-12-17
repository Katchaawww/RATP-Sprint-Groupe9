# Station RATP — Ligne 12

## Présentation du projet

Projet étudiant réalisé dans le cadre d'un sprint HETIC.

L'objectif est de concevoir une interface d'information voyageurs
pour les stations de la ligne 12 du métro parisien, reliant
Mairie d'Aubervilliers à Mairie d'Issy.

## Fonctionnalités

- Sélection parmi les 31 stations de la ligne 12.
- Affichage des prochains métros en temps réel.
- Écran quai A : direction Mairie d'Aubervilliers.
- Écran quai B : direction Mairie d'Issy.
- Plan dynamique autour de la station sélectionnée.
- Informations sur les perturbations du trafic.
- Affichage des correspondances ferroviaires.
- Informations sur les sorties de station.
- État des ascenseurs.
- Gestion des terminus.
- Gestion indicative de la fin de service.
- Actualisation automatique des données principales.

## Technologies utilisées

- HTML5
- CSS3
- JavaScript
- Node.js
- API PRIM — Île-de-France Mobilités
- API Navitia
- Figma
- Git et GitHub
- Vercel

## Architecture du projet

- index.html : sélection de la station et des écrans.
- quai-a.html : prochains métros direction Aubervilliers.
- quai-b.html : prochains métros direction Issy.
- plan.html : plan de ligne et informations trafic.
- station.html : informations sur la station.
- script.js : récupération et traitement des données.
- style.css : mise en forme des interfaces.
- api/ : routes serveur permettant d'interroger les API.

## Sécurité

La clé API PRIM est stockée dans une variable
d'environnement PRIM_KEY côté serveur.

Elle n'est pas exposée dans le code JavaScript client.

## Déploiement

Le projet est hébergé sur Vercel.

## Limites actuelles

- Le plan affiche sept stations autour de la station sélectionnée.
- Les informations dépendent de la disponibilité des API.
- La fin de service repose sur les horaires généraux de la ligne.
- Les services à proximité ne sont pas intégrés.

## Sources des données

https://prim.iledefrance-mobilites.fr/

## Mention légale

Projet étudiant HETIC, non affilié à la RATP
ni à Île-de-France Mobilités.

