# KALIMO — Les Jardins de Vauban

Site de présentation du programme immobilier neuf **Les Jardins de Vauban**, situé à Bordeaux. Il permet de consulter les lots disponibles (typologie, surface, étage, prix et statut), de les filtrer par type et d'envoyer une demande d'information à propos d'un lot.

Les données des lots et les demandes de contact sont gérées avec Airtable.

## Installation et lancement

### Prérequis

- Node.js et npm
- Les paramètres Airtable transmis par e-mail

### Installer les dépendances

À la racine du projet, exécutez :

```bash
npm install
```

### Configurer l'environnement

À la racine du projet, créez un fichier nommé `.env.local`, puis collez-y le contenu des paramètres Airtable qui vous ont été envoyés par e-mail.

### Démarrer le serveur de développement

```bash
npm run dev
```

Ouvrez ensuite [http://localhost:3000](http://localhost:3000) dans votre navigateur.

Pour créer une version de production et la démarrer :

```bash
npm run build
npm run start
```
