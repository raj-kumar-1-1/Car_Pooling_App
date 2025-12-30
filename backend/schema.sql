
CREATE DATABASE IF NOT EXISTS carpool;
USE carpool;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  password VARCHAR(255),
  role ENUM('driver','rider')
);

CREATE TABLE rides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  driver_id INT,
  origin VARCHAR(100),
  destination VARCHAR(100),
  date DATE,
  time TIME,
  seats INT,
  price INT
);

CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ride_id INT,
  rider_id INT,
  status VARCHAR(20)
);
