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

-- Ajouts d'exemples

INSERT INTO utilisateur (email, nom, prenom, password) VALUES
('alice@example.com', 'Dupont', 'Alice', 'hashed_password_1'),
('bob@example.com', 'Martin', 'Bob', 'hashed_password_2'),
('carla@example.com', 'Durand', 'Carla', 'hashed_password_3');

INSERT INTO reunion (email_organisateur, date, heure_debut, heure_fin, nom, description) VALUES
('alice@example.com', '2025-05-20', '10:00:00', '11:00:00', 'Réunion projet Alpha', 'Suivi de lavancement du projet Alpha'),
('bob@example.com', '2025-05-21', '14:00:00', '15:30:00', 'Point mensuel', 'Discussion des KPI du mois'),
('alice@example.com', '2025-05-22', '09:00:00', '10:30:00', 'Réunion RH', 'Révision des besoins en recrutement');

INSERT INTO participation (id_reunion, email_participant) VALUES
(1, 'bob@example.com'),
(2, 'alice@example.com');

INSERT INTO invitation (id_reunion, email_participant) VALUES
(1, 'carla@example.com'),
(3, 'carla@example.com');
