# 🛠️ Fichier `.env` – Configuration de l'application

Pour faire fonctionner cette application correctement, vous devez créer un fichier `.env` à la racine du projet. Ce fichier contient les **informations sensibles et personnalisées** que l'application utilise : accès à la base de données, envoi d'e-mails, etc.

## 🔍 À quoi servent les variables du `.env` ?

### 🔸 Base de données
Ces variables permettent à l’application de se connecter à votre base de données PostgreSQL.

- `DB_USER` : le nom d'utilisateur pour se connecter à la base de données.
- `DB_HOST` : l'adresse du serveur (en général `localhost` si tout est en local).
- `DB_DATABASE` : le nom de la base de données.
- `DB_PASSWORD` : le mot de passe de l'utilisateur de la base de données.

### 🔸 Cookie de session
- `SESSION_SECRET` : une phrase secrète utilisée pour sécuriser les cookies (comme une clé de chiffrement). Elle doit être longue et difficile à deviner.

### 🔸 Email
Ces variables sont utilisées pour envoyer des e-mails (ex : invitations à des réunions).

- `MAIL_SERVICE` : le fournisseur de messagerie (par exemple : `gmail`, `hotmail`, etc.).
- `MAIL_USER` : l’adresse e-mail utilisée pour envoyer les messages.
- `MAIL_PASSWORD` : le mot de passe de cette adresse, ou un mot de passe d'application (plus sécurisé).

---

## ✅ Exemple de fichier `.env`

Voici un exemple simplifié que vous pouvez adapter :

```env
# Connexion à la base de données
DB_USER=myuser
DB_HOST=localhost
DB_DATABASE=ma_base_de_donnees
DB_PASSWORD=motdepasse123

# Clé secrète pour les cookies de session
SESSION_SECRET=une_phrase_tres_secrete_et_longue

# Envoi de mails
MAIL_SERVICE=gmail
MAIL_USER=monemail@gmail.com
MAIL_PASSWORD=motdepasse_ou_token
