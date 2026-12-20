# AmanPay

Prototype d'une plateforme de paiement sécurisé (séquestre) entre acheteur et vendeur.
**Aucun vrai paiement n'est effectué** : le séquestre est simulé.

- `frontend/` : React + Vite (ton design `App.css` d'origine, JSX découpé en composants)
- `backend/`  : Java 21 + Spring Boot 3 (API REST, JWT, JPA, base H2 en fichier)

## Lancer le projet

Prérequis : Java 21, Maven 3.9+, Node 18+.

```bash
# Terminal 1 : backend (http://localhost:8080)
cd backend
mvn spring-boot:run

# Terminal 2 : frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Ouvre http://localhost:5173. Vite redirige `/api` vers le backend, donc rien à configurer en local.

Au premier démarrage, des données de démonstration sont créées (mot de passe : `demo1234`) :

| Compte | Rôle |
|---|---|
| `sara@amanpay.demo` | acheteuse (a déjà 2 transactions : AM-001, AM-002) |
| `karim@amanpay.demo` | vendeur (3 produits publiés) |

Pour tester le flux complet : connecte-toi en Sara, achète un produit dans **Marketplace**, puis
ouvre un second navigateur (ou une fenêtre privée) en Karim pour l'expédier.

## Flux d'une transaction

```
SECURED --(vendeur) expédier--> SHIPPED --(acheteur) livraison reçue--> DELIVERED
DELIVERED --(acheteur) demander inspection--> INSPECTION   (facultatif)
DELIVERED ou INSPECTION --(acheteur) confirmer--> RELEASED (paiement libéré)
```

C'est le backend qui décide quelles actions sont possibles pour chaque utilisateur
(champ `actions` de la réponse), le front affiche simplement les boutons correspondants.
Une transaction « de démonstration » (créée à la main, sans produit) n'a pas de vendeur :
l'acheteur fait alors avancer toutes les étapes lui-même.

## API (toutes les routes sauf `/api/auth/**` demandent `Authorization: Bearer <token>`)

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | inscription / connexion → `{ token, user }` |
| GET, PUT | `/api/me` | profil |
| POST | `/api/me/seller-request` | devenir vendeur (`idDocument`, `selfie`) |
| GET | `/api/products?q=` | marketplace |
| GET, POST, DELETE | `/api/products/mine`, `/api/products`, `/api/products/{id}` | côté vendeur |
| GET, POST | `/api/transactions?q=`, `/api/transactions` | liste, création (`productId` ou `productName`+`amount`) |
| GET | `/api/transactions/{ref}` | détail + timeline + actions possibles |
| POST | `/api/transactions/{ref}/actions/{ship\|deliver\|inspect\|confirm}` | faire avancer |
| GET, POST | `/api/complaints` | réclamations (lien optionnel vers une transaction) |
| GET, POST | `/api/notifications`, `/api/notifications/read-all`, `/api/notifications/{id}/read` | notifications |

## Configuration (`backend/src/main/resources/application.properties`)

- `AMANPAY_JWT_SECRET` : **à définir en production** (32 caractères minimum). La valeur par défaut est publique.
- `AMANPAY_CORS_ORIGINS` : origine(s) du front en production.
- `app.seller.auto-approve` : `true` = la demande vendeur est acceptée tout de suite (démo) ; `false` = elle reste `PENDING`.
- `app.seed.enabled` : `false` pour ne pas créer les comptes de démo.
- Base de données : H2 fichier dans `backend/data/`. Pour PostgreSQL/MySQL, change `spring.datasource.*` et ajoute le driver dans `pom.xml`.
- Front en production : `VITE_API_URL=https://ton-api npm run build`.

## Ce qui reste simulé / à faire avant une vraie mise en ligne

- Vrai paiement et séquestre (aucun prestataire de paiement connecté).
- Vérification d'identité des vendeurs (les fichiers sont seulement stockés, jamais analysés).
- Photos stockées en base64 dans la base (limite ~500 Ko) : à remplacer par un stockage de fichiers.
- Pas de réinitialisation de mot de passe, pas de limitation de tentatives de connexion, pas de tests automatisés.
- Le JWT est gardé dans `localStorage` (simple, mais exposé en cas de faille XSS).
