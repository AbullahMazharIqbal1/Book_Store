<?php
// Return JSON content
header('Content-Type: application/json');

// Step 1: Connect to the database
$host = 'localhost';        // XAMPP default
$username = 'root';         // Default for XAMPP
$password = '';             // Empty password in XAMPP
$database = 'kutabkhanaaa';  // Change this to your actual DB name

$conn = new mysqli($host, $username, $password, $database);

// Step 2: Check connection
if ($conn->connect_error) {
    die(json_encode(['error' => 'Database connection failed: ' . $conn->connect_error]));
}

// Step 3: Fetch all books from your table
$sql = "SELECT id, title, author, price, rating, genre, image, description FROM books";
$result = $conn->query($sql);

$books = [];

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $books[] = $row;
    }
}

// Step 4: Return books as JSON
echo json_encode($books);

// Step 5: Close connection
$conn->close();
?>
