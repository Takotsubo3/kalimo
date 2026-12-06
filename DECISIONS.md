# Décisions techniques — Les Jardins de Vauban

## Arbitrages de périmètre

- **Retenu :** catalogue des lots avec filtre T2/T3/T4, formulaire de contact avec consentement RGPD, statistiques du programme.
- **Écarté :** authentification, pagination côté client, limitation de débit (rate limiting), tests automatisés, SDK Airtable (appels `fetch` natifs).
- **Choix clés :** Server Components par défaut, `"use client"` limité à `LotsCatalog` et `InquiryForm`, lecture des lots en `no-store`, filtrage en mémoire, secrets Airtable uniquement côté serveur.
- _À compléter : autres compromis, limites connues, pistes d'amélioration._

## Usage de l'IA et relecture

- **Outil utilisé :** _À compléter (assistant, modèle)._
- **Tâches déléguées :** _À compléter (ex. génération initiale des composants, validation serveur)._
- **Relecture humaine :** _À compléter (ce qui a été vérifié, corrigé ou rejeté)._

## Temps passé

- **Heures réelles :** _À compléter_ h
- **Répartition :** _À compléter (mise en place, données, UI, formulaire, relecture)._
