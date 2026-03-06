-- Run this in MySQL before starting the server

CREATE DATABASE IF NOT EXISTS school_db;
USE school_db;

CREATE TABLE IF NOT EXISTS schools (
  id        INT PRIMARY KEY AUTO_INCREMENT,
  name      VARCHAR(255) NOT NULL,
  address   VARCHAR(500) NOT NULL,
  latitude  FLOAT        NOT NULL,
  longitude FLOAT        NOT NULL
);
