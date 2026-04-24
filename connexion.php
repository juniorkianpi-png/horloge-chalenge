<?php
// Paramètres de connexion WampServer
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');           // Mot de passe vide par défaut sur WampServer
define('DB_NAME', 'minuteur_taches');

$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode([
        'success' => false,
        'message' => 'Erreur de connexion : ' . $conn->connect_error
    ]));
}

$conn->set_charset('utf8mb4');
?>