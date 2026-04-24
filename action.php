<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'connexion.php';

$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch ($action) {

    // ─── Enregistrer une tâche ───────────────────────────────────────────────
    case 'enregistrer':
        $nom   = trim($_POST['nom']   ?? '');
        $duree = intval($_POST['duree'] ?? 0);
        $etat  = $_POST['etat'] ?? 'Non terminé';
        if ($nom === '' || $duree <= 0) {
            echo json_encode(['success' => false, 'message' => 'Données invalides.']);
            break;
        }
        if (!in_array($etat, ['Terminé', 'Non terminé'])) {
            $etat = 'Non terminé';
        }

        $stmt = $conn->prepare("INSERT INTO taches (nom, duree, etat) VALUES (?, ?, ?)");
        $stmt->bind_param('sis', $nom, $duree, $etat);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Tâche enregistrée avec succès.']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Erreur lors de l\'enregistrement.']);
        }
        $stmt->close();
        break;

    // ─── Récupérer l'historique ──────────────────────────────────────────────
    case 'historique':
        $result = $conn->query("SELECT nom, duree, etat, date_creation FROM taches ORDER BY date_creation DESC");

        if (!$result) {
            echo json_encode(['success' => false, 'message' => 'Erreur lors de la récupération.']);
            break;
        }

        $taches = [];
        while ($row = $result->fetch_assoc()) {
            $taches[] = $row;
        }

        echo json_encode(['success' => true, 'data' => $taches]);
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Action inconnue.']);
        break;
}

$conn->close();