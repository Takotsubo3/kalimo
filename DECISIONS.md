# Décisions — Les Jardins de Vauban (KALIMO)

## Périmètre
- Microsite public : catalogue de lots + formulaire de demande (pas d’espace pro).
- Backend = Airtable REST ; secrets uniquement côté serveur.
- Base `appAZ5FvZHIe9cvJd` ; tables via ids (`Lots` `tblC6w7KmJT2lA6MV`, `Leads` `tblky8Rluvcp7mhQ1`).
- Lead créé avec `lead_status: nouveau`, `consent: true`, `source: site-web`, lien `interested_lot`.
- Une branche / PR par étape pour faciliter la relecture.

## Choix de scope (à compléter)
- Inclus : catalogue (reference/type/area/price/status) + formulaire prénom/nom/email/phone/message/RGPD.
- Exclu / reporté : affichage `floor`, back-office leads.
- Schéma Airtable : aligné sur les noms de champs réels (`area`≠`Surface_m2`, etc.).

## IA — usage et relecture (à compléter)
- Outils / modèles utilisés : _
- Ce qui a été généré vs écrit à la main : _
- Points relus / modifiés avant merge : _

## Temps passé (à compléter)
- Estimation initiale : _
- Temps réel : _ h
- Écart notable : _
