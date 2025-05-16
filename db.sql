-- Création de la table utilisateur
CREATE TABLE IF NOT EXISTS utilisateur (
    email VARCHAR(255) PRIMARY KEY,
    nom VARCHAR(100),
    prenom VARCHAr(100),
    password VARCHAR(255)
);

-- Création de la table reunion
CREATE TABLE IF NOT EXISTS reunion (
    id SERIAL PRIMARY KEY,
    email_organisateur VARCHAR(255),
    date DATE,
    heure_debut TIME,
    heure_fin TIME,
    nom VARCHAR(255) NOT NULL,
    description VARCHAR(200) NOT NULL,
    CONSTRAINT reunion_email_organisateur_fkey FOREIGN KEY (email_organisateur) REFERENCES utilisateur(email) ON DELETE CASCADE
);

-- Création de la table participation
CREATE TABLE IF NOT EXISTS participation (
    id_reunion INT,
    email_participant VARCHAR(255),
    PRIMARY KEY (id_reunion, email_participant),
    CONSTRAINT fk_reunion_participation FOREIGN KEY (id_reunion) REFERENCES reunion(id) ON DELETE CASCADE
);

-- Création de la table invitation
CREATE TABLE IF NOT EXISTS invitation (
    id_reunion INT,
    email_participant VARCHAR(255),
    PRIMARY KEY (id_reunion, email_participant),
    CONSTRAINT fk_reunion_invitation FOREIGN KEY (id_reunion) REFERENCES reunion(id) ON DELETE CASCADE
);