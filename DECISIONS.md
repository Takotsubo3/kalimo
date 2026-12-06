# Décisions techniques — Les Jardins de Vauban

## Périmètre

- **Traité :** catalogue des lots avec filtre T2/T3/T4 (compteurs), badges de statut, formulaire de demande avec consentement RGPD, synthèse du programme (lots disponibles), en-tête, pied de page.
- **Écarté :** authentification, pagination, limitation de débit, anti-spam (honeypot/CAPTCHA), tests automatisés, SDK Airtable (`fetch` natif), ESLint (retiré pour alléger : 352 → 51 paquets).
- **Choix clés :** Server Components par défaut ; `"use client"` limité à `LotsCatalog` et `InquiryForm` ; secrets Airtable lus côté serveur uniquement ; validation refaite côté serveur ; filtrage en mémoire.

## Hypothèses

- Les lots « Optionné » restent visibles et peuvent faire l'objet d'une demande ; les lots « Vendu » sont visibles mais sans bouton.
- La base contient une dizaine de lots fictifs et non 48, comme le brief l'autorise.
- Airtable est un sous-traitant hébergé hors UE : à signaler au client (DPA, clauses contractuelles types).
- Conservation des prospects : 3 ans (référence CNIL).

## Limites connues

- Lecture Airtable en `no-store` : chaque visite appelle l'API (limite de 5 req/s par base). Piste : cache avec `revalidate`.
- Le statut et le type des lots ne sont pas validés (cast TypeScript) : une valeur inattendue dans Airtable casserait l'affichage.
- L'application enregistre la date de consentement via le champ Airtable `consent_date` (champ created-time). La durée de conservation de 3 ans n'est pas automatisée : elle nécessite une procédure ou une purge manuelle.
- Le serveur ne vérifie pas qu'un lot est encore disponible, ni qu'il existe.
- Pas de page de politique de confidentialité ni de mentions légales détaillées (simple mention dans le pied de page).
- `/api/lots` n'est plus utilisé par l'interface. Le nom de la table des demandes doit être aligné (`AIRTABLE_DEMANDES_TABLE`).

## Usage de l'IA et relecture

- **Outil :** OpenCode avec Claude Sonnet 5.5.
- **Délégué :** tout le code du site a été écrit par l'agent. J'ai rédigé le plan du projet (6 tranches, règles strictes) et l'agent l'a suivi une tranche à la fois.
- **Pilotage :** une branche et une PR par tranche, sans paquet supplémentaire, secrets côté serveur uniquement.
- **Relecture humaine :** j'ai relu chaque tranche, créé la PR et fusionné une fois satisfait, avec des corrections quand c'était nécessaire par rapport au plan.
- **Vérifié par l'IA :** `next build` réussi, absence de secret dans l'historique Git et dans le code client.

## Livrables

- **URL Vercel :** _https://kalimo-tau.vercel.app/_
- **Dépôt GitHub :** https://github.com/Takotsubo3/kalimo
- **Airtable :** accès en lecture ou capture de la structure (tables `Lots` et `Demandes`) 

## Données

### ERD

![alt text](image-3.png)

### Lots

![Table Airtable des lots](./image.png)

### Demandes (Leads)

![Table Airtable des demandes et des leads](./image-1.png)

### Lots regroupés par statut

![Vue Airtable des lots regroupés par statut](./image-2.png)

## Temps passé

- **Heures réelles :** _2h50_ h (cible du brief : 2 h 30 à 3 h).
- **Répartition prévue (une tranche = une branche + une PR) :**
  - Plan, règles et mise en Airtable : ~40 min
  - Mise en place Next.js (`chore/nextjs-setup`) : ~5 min
  - Couche de données Airtable (`feat/airtable-data-layer`) : ~10 min
  - Catalogue et filtre (`feat/lots-catalog-filter`) : ~30 min
  - Formulaire RGPD et API (`feat/rgpd-inquiry-form`) : ~30 min
  - Page d'accueil et statistiques (`feat/program-overview-stats`) : ~25 min
  - Interface, paquets et `DECISIONS.md` : ~30 min
  - Relecture, corrections, PR et fusion : incluse dans chaque tranche
- _Estimation du plan : 3h_
