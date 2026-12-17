# Sprint 2 - Station RATP - Groupe 9

## Présentation du projet

Ce projet est réalisé dans le cadre d'un sprint étudiant à HETIC.

L'objectif est de créer un dispositif d'information voyageur pour les 31 stations de la ligne 12 du métro parisien, en utilisant les données officielles d'Île-de-France Mobilités.

## Fonctionnalités

- Sélection d'une station de la ligne 12.
- Affichage des prochains passages en temps réel dans les deux directions.
- Actualisation automatique des horaires toutes les 60 secondes.
- Affichage du plan de la ligne.
- Affichage des perturbations et des travaux.
- Affichage des correspondances.
- Affichage des sorties.
- Affichage de l'état des ascenseurs.
- Navigation entre les quatre écrans.

## Technologies utilisées

- HTML : structure des écrans.
- CSS : mise en forme.
- JavaScript : récupération et affichage des données.
- Node.js : gestion des requêtes vers les API côté serveur.
- Git et GitHub : gestion du code source.
- Vercel : hébergement du site.
- Figma : conception des maquettes.

## Sources des données

Les données proviennent de la plateforme PRIM et de l'Open Data d'Île-de-France Mobilités.

- Horaires en temps réel : API Stop Monitoring.
- Stations, correspondances et trafic : API Navitia.
- Sorties : référentiel des arrêts et des accès.
- Équipements : données sur l'état des ascenseurs.

## Sécurité

Les clés API sont stockées dans les variables d'environnement de Vercel. Elles ne sont pas directement accessibles depuis le navigateur.

Les requêtes vers les API sont effectuées côté serveur.

## Lancement du projet

Le projet est accessible directement depuis un navigateur :

https://ratp-sprint-groupe9.vercel.app

Pour récupérer le projet en local :

`git clone https://github.com/Katchaawww/RATP-Sprint-Groupe9.git`

Pour faire fonctionner les API en local, il est nécessaire de configurer les variables d'environnement contenant les clés API et d'utiliser un environnement compatible avec les fonctions serveur de Vercel.

## Mention légale

Projet étudiant HETIC, non affilié à la RATP ni à Île-de-France Mobilités.
