-- ============================================================
-- College Event Management System — Database Schema
-- Database: event_management
-- ============================================================

CREATE DATABASE IF NOT EXISTS event_management;
USE event_management;

-- ============================================================
-- TABLE 1: student
-- ============================================================
CREATE TABLE IF NOT EXISTS student (
  student_id        INT PRIMARY KEY AUTO_INCREMENT,
  name              VARCHAR(100) NOT NULL,
  email             VARCHAR(150) NOT NULL UNIQUE,
  phone             VARCHAR(15),
  department        VARCHAR(100),
  year              INT,
  college_id_number VARCHAR(50),
  password          VARCHAR(255) NOT NULL,
  role              VARCHAR(20) DEFAULT 'Student'
);

-- ============================================================
-- TABLE 2: venue
-- ============================================================
CREATE TABLE IF NOT EXISTS venue (
  venue_id       INT PRIMARY KEY AUTO_INCREMENT,
  venue_name     VARCHAR(100) NOT NULL,
  location       VARCHAR(200),
  capacity       INT,
  has_projector  BOOLEAN DEFAULT FALSE
);

-- ============================================================
-- TABLE 3: organizer
-- ============================================================
CREATE TABLE IF NOT EXISTS organizer (
  organizer_id           INT PRIMARY KEY AUTO_INCREMENT,
  organizer_name         VARCHAR(100) NOT NULL,
  email                  VARCHAR(150) NOT NULL UNIQUE,
  password               VARCHAR(255) NOT NULL,
  role                   ENUM('Faculty', 'Student Coordinator', 'External', 'Other') DEFAULT 'Faculty',
  contact                VARCHAR(15),
  department_association VARCHAR(100)
);

-- ============================================================
-- TABLE 4: event
-- ============================================================
CREATE TABLE IF NOT EXISTS event (
  event_id          INT PRIMARY KEY AUTO_INCREMENT,
  event_name        VARCHAR(150) NOT NULL,
  event_date        DATETIME NOT NULL,
  event_type        ENUM('Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other') DEFAULT 'Other',
  capacity          INT DEFAULT 100,
  description       TEXT,
  registration_fee  DECIMAL(10, 2) DEFAULT 0.00,
  event_status      ENUM('Upcoming', 'Ongoing', 'Completed', 'Cancelled') DEFAULT 'Upcoming',
  venue_id          INT,
  organizer_id      INT,
  FOREIGN KEY (venue_id)     REFERENCES venue(venue_id) ON DELETE SET NULL,
  FOREIGN KEY (organizer_id) REFERENCES organizer(organizer_id) ON DELETE SET NULL
);

-- ============================================================
-- TABLE 5: registration
-- ============================================================
CREATE TABLE IF NOT EXISTS registration (
  registration_id   INT PRIMARY KEY AUTO_INCREMENT,
  registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status            ENUM('Pending', 'Confirmed', 'Cancelled') DEFAULT 'Pending',
  student_id        INT NOT NULL,
  event_id          INT NOT NULL,
  FOREIGN KEY (student_id) REFERENCES student(student_id) ON DELETE CASCADE,
  FOREIGN KEY (event_id)   REFERENCES event(event_id) ON DELETE CASCADE,
  UNIQUE KEY unique_registration (student_id, event_id)
);

-- ============================================================
-- TABLE 6: participant
-- ============================================================
CREATE TABLE IF NOT EXISTS participant (
  participant_id         INT PRIMARY KEY AUTO_INCREMENT,
  participation_status   ENUM('Participated', 'Absent') DEFAULT 'Absent',
  result                 VARCHAR(200),
  certificate_issued     BOOLEAN DEFAULT FALSE,
  registration_id        INT NOT NULL UNIQUE,
  FOREIGN KEY (registration_id) REFERENCES registration(registration_id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE 7: payment
-- ============================================================
CREATE TABLE IF NOT EXISTS payment (
  payment_id            INT PRIMARY KEY AUTO_INCREMENT,
  amount                DECIMAL(10, 2) NOT NULL,
  payment_mode          ENUM('UPI', 'Card', 'Cash', 'Net Banking') DEFAULT 'UPI',
  payment_status        ENUM('Success', 'Failed', 'Pending') DEFAULT 'Pending',
  payment_date          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  transaction_reference VARCHAR(100),
  registration_id       INT NOT NULL,
  FOREIGN KEY (registration_id) REFERENCES registration(registration_id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE 8: sponsor
-- ============================================================
CREATE TABLE IF NOT EXISTS sponsor (
  sponsor_id          INT PRIMARY KEY AUTO_INCREMENT,
  company_name        VARCHAR(150) NOT NULL,
  sponsorship_type    VARCHAR(100),
  sponsorship_amount  DECIMAL(12, 2),
  sponsorship_status  ENUM('Requested', 'Pending', 'Confirmed', 'Rejected') DEFAULT 'Requested',
  event_id            INT,
  FOREIGN KEY (event_id) REFERENCES event(event_id) ON DELETE SET NULL
);

-- ============================================================
-- TABLE 9: feedback
-- ============================================================
CREATE TABLE IF NOT EXISTS feedback (
  feedback_id     INT PRIMARY KEY AUTO_INCREMENT,
  rating          INT CHECK (rating BETWEEN 1 AND 5),
  comments        TEXT,
  participant_id  INT NOT NULL,
  FOREIGN KEY (participant_id) REFERENCES participant(participant_id) ON DELETE CASCADE
);

-- ============================================================
-- TRIGGER: Auto-set payment_status = 'Success' on INSERT
-- ============================================================
DROP TRIGGER IF EXISTS auto_payment_success;

DELIMITER $$

CREATE TRIGGER auto_payment_success
BEFORE INSERT ON payment
FOR EACH ROW
BEGIN
  SET NEW.payment_status = 'Success';
END$$

DELIMITER ;

-- ============================================================
-- Optional: Admin table for super admin login
-- ============================================================
CREATE TABLE IF NOT EXISTS admin (
  admin_id  INT PRIMARY KEY AUTO_INCREMENT,
  name      VARCHAR(100) NOT NULL,
  email     VARCHAR(150) NOT NULL UNIQUE,
  password  VARCHAR(255) NOT NULL,
  role      VARCHAR(20) DEFAULT 'Admin'
);

-- ============================================================
-- TABLE 11: chatbot_kb  (Ayve Knowledge Base)
-- Stores static FAQ intents + canned Markdown responses.
-- The chatController checks this table BEFORE running any
-- live DB query, so every quick-hint button always works.
-- ============================================================
CREATE TABLE IF NOT EXISTS chatbot_kb (
  kb_id       INT PRIMARY KEY AUTO_INCREMENT,
  intent      VARCHAR(100) NOT NULL UNIQUE,   -- machine-readable key
  keywords    TEXT         NOT NULL,           -- comma-separated trigger words
  response    TEXT         NOT NULL,           -- Markdown answer ({name} = user first name)
  role_target VARCHAR(20)  DEFAULT 'All',      -- All | Student | Organizer | Admin
  priority    INT          DEFAULT 10          -- lower number = matched first
);
