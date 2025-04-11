-- Créer la base de données planification_reunion si elle n'existe pas
DO
$$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'planification_reunio') THEN
        CREATE DATABASE planification_reunio;
    END IF;
END
$$;

-- Connexion à la base de données planification_reunio
\c planification_reunio;

-- Créer l'utilisateur server s'il n'existe pas
DO
$$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'server') THEN
        CREATE USER server WITH ENCRYPTED PASSWORD '0123456789';
    END IF;
END
$$;

-- Attribution des privilèges à l'utilisateur server pour la base de données
GRANT ALL PRIVILEGES ON DATABASE planification_reunio TO server;

-- Création de la table utilisateur
CREATE TABLE IF NOT EXISTS utilisateur (
    nom VARCHAR(100),
    prenom VARCHAR(100),
    email VARCHAR(255) PRIMARY KEY,
    password VARCHAR(255)
);

-- Création de la table reunion
CREATE TABLE IF NOT EXISTS reunion (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    description VARCHAR(200) NOT NULL,
    email_organisateur VARCHAR(255),
    date DATE,
    heure_debut TIME,
    heure_fin TIME,
    CONSTRAINT fk_organisateur FOREIGN KEY (email_organisateur) REFERENCES utilisateur(email)
);

-- Création de la table participation
CREATE TABLE IF NOT EXISTS participation (
    id_reunion INT,
    email_participant VARCHAR(255),
    PRIMARY KEY (id_reunion, email_participant),
    CONSTRAINT fk_reunion FOREIGN KEY (id_reunion) REFERENCES reunion(id),
    CONSTRAINT fk_participant FOREIGN KEY (email_participant) REFERENCES utilisateur(email)
);

-- Création de la table invitation
CREATE TABLE IF NOT EXISTS invitation (
    id_reunion INT,
    email_participant VARCHAR(255),
    PRIMARY KEY (id_reunion, email_participant),
    CONSTRAINT fk_reunion FOREIGN KEY (id_reunion) REFERENCES reunion(id),
    CONSTRAINT fk_participant FOREIGN KEY (email_participant) REFERENCES utilisateur(email)
);

-- Attribution des privilèges à l'utilisateur 'server' pour la table 'utilisateur'
GRANT SELECT, INSERT, UPDATE, DELETE ON utilisateur TO server;

-- Attribution des privilèges à l'utilisateur 'server' pour la table 'reunion'
GRANT SELECT, INSERT, UPDATE, DELETE ON reunion TO server;

-- Attribution des privilèges à l'utilisateur 'server' pour la table 'participation'
GRANT SELECT, INSERT, UPDATE, DELETE ON participation TO server;

-- Attribution des privilèges à l'utilisateur 'server' pour la table 'invitation'
GRANT SELECT, INSERT, UPDATE, DELETE ON invitation TO server;
