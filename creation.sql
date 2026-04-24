CREATE DATABASE IF NOT EXISTS minuteur_taches CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE minuteur_taches;

CREATE TABLE IF NOT EXISTS taches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    duree INT NOT NULL COMMENT 'Durée en minutes',
    etat ENUM('Terminé', 'Non terminé') NOT NULL,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
