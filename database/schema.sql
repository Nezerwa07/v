CREATE DATABASE IF NOT EXISTS VRS;

USE VRS;

CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(50)     NOT NULL UNIQUE,
  password    VARCHAR(255)    NOT NULL,
  role        ENUM('admin', 'customer') NOT NULL DEFAULT 'customer'
);

CREATE TABLE IF NOT EXISTS customers (
  id          INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
  full_name   VARCHAR(100)    NOT NULL,
  national_id VARCHAR(20)     NOT NULL UNIQUE,
  phone       VARCHAR(20)     NOT NULL,
  email       VARCHAR(100)    DEFAULT NULL,
  address     TEXT            DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS vehicles (
  id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
  plate_number    VARCHAR(20)     NOT NULL UNIQUE,
  brand           VARCHAR(50)     NOT NULL,
  model           VARCHAR(50)     NOT NULL,
  year            YEAR            NOT NULL,
  vehicle_type    VARCHAR(30)     NOT NULL,
  purchase_price  DECIMAL(12, 2)  NOT NULL,
  status          ENUM('available', 'rented', 'maintenance', 'retired', 'reserved')
                                  NOT NULL DEFAULT 'available'
);

CREATE TABLE IF NOT EXISTS reservation_rental (
  id                  INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
  customer_id         INT UNSIGNED    NOT NULL REFERENCES customers (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  vehicle_id          INT UNSIGNED    NOT NULL REFERENCES vehicles (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  user_id             INT UNSIGNED    NOT NULL REFERENCES users (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  reservation_date    DATE            NOT NULL,
  start_date          DATE            NOT NULL,
  end_date            DATE            NOT NULL,
  reservation_status  ENUM('pending', 'confirmed', 'cancelled', 'completed')
                                      NOT NULL DEFAULT 'pending',
  rental_date         DATE            DEFAULT NULL,
  return_fee          DECIMAL(10, 2)  DEFAULT NULL,
  rental_status       ENUM('reserved', 'active', 'completed', 'cancelled')
                                      NOT NULL DEFAULT 'reserved'
);
