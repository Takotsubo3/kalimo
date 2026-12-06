# Correspondance des données — Les Jardins de Vauban

Ce document présente la correspondance des données entre les bases Airtable, l'application Next.js et l'interface utilisateur. Il décrit les flux en lecture des lots et en écriture des demandes de contact.

## Objet

La correspondance garantit que les données conservent la même signification lors de leur passage d'Airtable vers l'application, puis du formulaire vers Airtable.

Les conventions utilisées sont les suivantes :

| Couche | Convention | Exemple |
|---|---|---|
| Colonnes Airtable | `snake_case` | `last_name`, `interested_lot` |
| Types et JSON Next.js | `camelCase` | `lastName`, `lotId` |
| Interface | Français formaté | `42,5 m²`, `185 000 €` |

## Architecture générale

```
LECTURE
Airtable « Lots » ─► airtable.ts (toLot) ─► page.tsx ─► LotsCatalog / ProgramHero ─► écran
  fiche brute         objet Lot typé          serveur       mise en forme (m², €, RDC)

ÉCRITURE
InquiryForm ─► POST /api/inquiries ─► airtable.ts (createInquiryInAirtable) ─► Airtable « Leads »
  navigateur       validation serveur        renommage des champs                nouvelle ligne
```

## Modèle de données

```mermaid
erDiagram
    LOTS ||--o{ LEADS : "interested_lot"
    LOTS {
        text reference PK
        select type "T2, T3, T4"
        number area "1 décimale"
        number floor "0 = RDC"
        currency price "EUR, 0 décimale"
        select status "disponible, optionné, vendu"
    }
    LEADS {
        text last_name PK
        text first_name
        email email
        phone phone "optionnel"
        link interested_lot FK
        longtext message
        checkbox consent
        created_time consent_date
        select lead_status "nouveau, contacté, qualifié, clos"
        text source
    }
```

- Un lot peut être associé à plusieurs demandes.
- Une demande concerne au plus un lot.
- `PK` désigne le champ principal affiché par Airtable. L'identifiant technique est l'identifiant d'enregistrement (`recXXXXXXXXXXXXXX`). Il est utilisé comme `id` du lot et comme valeur du champ lié.
- La colonne `Leads` de la table `Lots` est générée automatiquement par Airtable et n'est pas utilisée par le code applicatif.

## Lecture : table `Lots` vers l'écran

`toLot()` (`src/lib/airtable.ts`) transforme chaque fiche Airtable en objet `Lot` (`src/types/real-estate.ts`).

| Colonne Airtable | Propriété `Lot` | Transformation | Affichage |
|---|---|---|---|
| *(ID d'enregistrement)* | `id` | copié tel quel | clé interne, sélection d'un lot |
| `reference` | `reference` | texte | titre de la carte (`A-101`) |
| `type` | `type` (`T2` / `T3` / `T4`) | typé `LotType` | filtres avec compteurs, ligne de la carte |
| `area` | `area` | nombre | `42,5 m²` (fr-FR, 1 décimale) |
| `floor` | `floor` | nombre | `RDC` si 0, sinon `Étage 2` |
| `price` | `price` | nombre | `185 000 €` (fr-FR, sans décimale) |
| `status` | `status` (`disponible` / `optionné` / `vendu`) | typé `LotStatus` | badge, compteurs, état du bouton |

**Effet du statut**

| Statut | Badge | Lot affiché | Bouton « Demander le plan » | Compteur du hero |
|---|---|---|---|---|
| `disponible` | vert | oui | actif | Disponibles |
| `optionné` | ambre | oui | actif (demande possible) | Optionnés |
| `vendu` | gris | oui | désactivé (« Lot vendu ») | Vendus |

**Origine des chiffres**

| Affichage | Calcul |
|---|---|
| Cartes | liste complète renvoyée par Airtable (toutes les pages), lue en `no-store` pour refléter immédiatement les modifications |
| Compteur de filtre `T3 (4)` | `lots.filter(type === "T3").length`, côté navigateur |
| « X lots disponibles sur Y » | comptage par statut dans `page.tsx`, côté serveur |

## Écriture : formulaire vers la table `Leads`

**Saisies du visiteur**

| Saisie | Envoi (JSON) | Contrôle serveur (`route.ts`) | Colonne Airtable | Type |
|---|---|---|---|---|
| Prénom | `firstName` | nettoyé, 100 car. max, obligatoire | `first_name` | texte |
| Nom | `lastName` | nettoyé, 100 car. max, obligatoire | `last_name` | texte (champ principal) |
| E-mail | `email` | nettoyé, 200 car. max, format e-mail | `email` | e-mail |
| Téléphone | `phone` | nettoyé, 30 car. max, chiffres et `+ ( ) . -`, 6 à 20 car., obligatoire dans le formulaire | `phone` | téléphone |
| Message | `message` | nettoyé, 2000 car. max | `message` | texte long |
| Consentement | `rgpdConsent` | doit valoir exactement `true`, sinon erreur 400 | `consent` | case à cocher |
| *(clic sur un lot)* | `lotId` | 30 car. max, format d'ID Airtable (`rec` + 14 car.) | `interested_lot` | enregistrement lié |

**Champs renseignés automatiquement**

| Colonne | Valeur | Renseigné par |
|---|---|---|
| `lead_status` | `"nouveau"` | le code (`airtable.ts`) |
| `source` | `"site web"` | le serveur (`route.ts`) |
| `consent_date` | date et heure de création | Airtable (champ de date de création) |

Le visiteur ne peut pas modifier ces trois champs. La date de consentement est fixée par Airtable, ce qui constitue une preuve fiable du moment de l'enregistrement.

**Lien vers le lot.** `interested_lot` est un enregistrement lié : Airtable attend un tableau d'ID, et non la référence visible.

```json
"interested_lot": ["recAb12Cd34Ef56Gh"]   // lot choisi
"interested_lot": []                       // aucun lot choisi
```

**Réponse au navigateur.** `{ ok: true }` (201), ou `{ error: "…" }` (400 si la saisie est invalide, 502 si Airtable est indisponible). Aucune donnée personnelle n'est journalisée ni renvoyée.

## Règles de protection des données

- Les données reçues sont limitées aux champs nécessaires au traitement de la demande.
- Le téléphone est obligatoire dans l'interface, conformément au formulaire actuel.
- Le consentement doit avoir la valeur booléenne `true` avant tout enregistrement.
- La source est fixée par le serveur à `site web`.
- Les identifiants Airtable sont validés côté serveur avant la création du lien.
- Les jetons Airtable sont utilisés exclusivement côté serveur et ne sont jamais renvoyés au navigateur.
- Airtable enregistre automatiquement la date de consentement dans `consent_date`.
- La suppression ou l'anonymisation des prospects après la durée de conservation doit faire l'objet d'une procédure opérationnelle distincte.

## Paramètres de configuration

| Variable | Rôle | Défaut |
|---|---|---|
| `AIRTABLE_API_TOKEN` | jeton d'accès (secret, serveur uniquement) | aucun |
| `AIRTABLE_BASE_ID` | identifiant de la base (serveur uniquement) | aucun |
| `AIRTABLE_LOTS_TABLE` | table des lots | `Lots` |
| `AIRTABLE_DEMANDES_TABLE` | table des demandes | `Leads` |

## Points de vigilance

- Les champs `type` et `status` sont convertis en unions TypeScript sans contrôle dynamique des valeurs reçues. Une valeur nouvelle ou mal orthographiée pourrait modifier l'affichage ou les compteurs.
- Chaque consultation de la page d'accueil interroge Airtable : le cache ou une stratégie de revalidation doit être envisagé lorsque le trafic augmente.
- Le serveur vérifie la validité du format d'un identifiant de lot, mais ne vérifie pas actuellement l'existence du lot ni son statut au moment de l'enregistrement.
- Les noms techniques des tables doivent rester alignés entre Airtable, les variables d'environnement et la documentation.
