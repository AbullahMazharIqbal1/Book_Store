<?php
header('Content-Type: application/json');

// DB connection
$host = 'localhost';
$username = 'root';
$password = '';
$database = 'kutabkhanaaa';

$conn = new mysqli($host, $username, $password, $database);
if ($conn->connect_error) {
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed']);
    exit;
}

// Get POST data
$firstName = $_POST['firstName'];
$lastName = $_POST['lastName'];
$email = $_POST['email'];
$phone = $_POST['phone'];
$address = $_POST['address'];
$city = $_POST['city'];
$province = $_POST['province'];
$postalCode = $_POST['postalCode'];
$country = $_POST['country'];
$paymentMethod = $_POST['paymentMethod'];
$notes = $_POST['notes'];
$cartItems = json_decode($_POST['cartItems'], true);

// Calculate totals
$subtotal = 0;
foreach ($cartItems as $item) {
    $subtotal += $item['price'] * $item['quantity'];
}
$shipping = $subtotal >= 7000 ? 0 : 200;
$total = $subtotal + $shipping;
$orderNumber = strtoupper(uniqid('KUTAB-'));
$orderDate = date('Y-m-d H:i:s');

// Insert into `orders` table
$stmt = $conn->prepare("INSERT INTO orders (first_name, last_name, email, phone, address, city, province, postal_code, country, payment_method, notes, order_number, order_date, subtotal, shipping, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("sssssssssssssiii", $firstName, $lastName, $email, $phone, $address, $city, $province, $postalCode, $country, $paymentMethod, $notes, $orderNumber, $orderDate, $subtotal, $shipping, $total);

if ($stmt->execute()) {
    $orderId = $stmt->insert_id;

    // Insert items
    foreach ($cartItems as $item) {
        $title = $item['title'];
        $quantity = $item['quantity'];
        $price = $item['price'];

        $itemStmt = $conn->prepare("INSERT INTO order_items (order_id, title, quantity, price) VALUES (?, ?, ?, ?)");
        $itemStmt->bind_param("isii", $orderId, $title, $quantity, $price);
        $itemStmt->execute();
    }

    echo json_encode([
        'status' => 'success',
        'orderNumber' => $orderNumber,
        'orderDate' => $orderDate
    ]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to save order.']);
}

$conn->close();
?>
