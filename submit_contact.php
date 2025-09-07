<?php
// Database configuration
$host = 'localhost';
$dbname = 'kutabkhanaaa';
$username = 'root'; // Default XAMPP username
$password = '';     // Default XAMPP password (empty)

try {
    // Connect to MySQL
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Get form data
    $firstName = $_POST['firstName'] ?? '';
    $lastName = $_POST['lastName'] ?? '';
    $email = $_POST['email'] ?? '';
    $subject = $_POST['subject'] ?? '';
    $message = $_POST['message'] ?? '';

    // Insert into database
    $stmt = $pdo->prepare("INSERT INTO contact_messages (first_name, last_name, email, subject, message) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$firstName, $lastName, $email, $subject, $message]);

    // Success response (for AJAX)
    echo json_encode(['success' => true, 'message' => 'Thank you! We will contact you soon.']);
} catch (PDOException $e) {
    // Error response
    echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
}
?>