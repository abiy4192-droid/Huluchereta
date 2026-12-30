SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `huluchereta` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `huluchereta`;

DROP TABLE IF EXISTS awards, bids, tender_invitations, tenders, review_actions, documents, applications,
  past_projects, notifications, notification_preferences, otp_codes, refresh_tokens, audit_logs,
  client_profiles, contractor_profiles, users;

CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(150) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  phone         VARCHAR(20)  NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('Contractor','Client','Editor','SuperAdmin') NOT NULL,
  status        ENUM('Pending Review','Changes Requested','Active','Rejected','Suspended') NOT NULL DEFAULT 'Pending Review',
  last_login_at DATETIME NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE refresh_tokens (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_refresh_hash (token_hash),
  KEY ix_refresh_user (user_id),
  CONSTRAINT fk_refresh_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE otp_codes (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email      VARCHAR(255) NOT NULL,
  code_hash  VARCHAR(255) NOT NULL,
  purpose    VARCHAR(30)  NOT NULL,
  attempts   INT UNSIGNED NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  used_at    DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_otp_lookup (email, purpose, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE audit_logs (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_id   INT UNSIGNED NULL,
  action     VARCHAR(60)  NOT NULL,
  entity     VARCHAR(40)  NOT NULL,
  entity_id  INT UNSIGNED NULL,
  details    LONGTEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_audit_action (action, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE contractor_profiles (
  id                      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id                 INT UNSIGNED NOT NULL,
  reference               VARCHAR(40)  NOT NULL,
  company_name            VARCHAR(255) NOT NULL,
  tin                     VARCHAR(10)  NOT NULL,
  business_license_no     VARCHAR(80)  NULL,
  business_license_expiry DATE NULL,
  coc_number              VARCHAR(80)  NULL,
  coc_expiry              DATE NULL,
  issuing_authority       VARCHAR(255) NULL,
  license_grade           TINYINT UNSIGNED NULL,
  is_consultancy          TINYINT(1) NOT NULL DEFAULT 0,
  trade_categories        LONGTEXT NOT NULL,
  tax_clearance_no        VARCHAR(60) NULL,
  tax_clearance_expiry    DATE NULL,
  vat_no                  VARCHAR(60) NULL,
  vat_expiry              DATE NULL,
  address                 VARCHAR(255) NOT NULL,
  verified_at             DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cp_user (user_id),
  UNIQUE KEY uq_cp_ref (reference),
  UNIQUE KEY uq_cp_tin (tin),
  CONSTRAINT fk_cp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE client_profiles (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id         INT UNSIGNED NOT NULL,
  legal_name      VARCHAR(255) NOT NULL,
  org_type        VARCHAR(60)  NOT NULL,
  entity_category VARCHAR(20)  NOT NULL,
  tin             VARCHAR(10)  NOT NULL,
  registration_no VARCHAR(80)  NOT NULL,
  address         VARCHAR(255) NOT NULL,
  rep_name        VARCHAR(150) NOT NULL,
  rep_title       VARCHAR(150) NOT NULL,
  rep_phone       VARCHAR(20)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_client_user (user_id),
  UNIQUE KEY uq_client_tin (tin),
  CONSTRAINT fk_client_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE past_projects (
  id                    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  contractor_profile_id INT UNSIGNED NOT NULL,
  title                 VARCHAR(500) NOT NULL,
  client                VARCHAR(255) NOT NULL,
  year                  SMALLINT UNSIGNED NOT NULL,
  value_etb             DECIMAL(18,2) NOT NULL,
  verified              TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY ix_pp_profile (contractor_profile_id),
  CONSTRAINT fk_pp_profile FOREIGN KEY (contractor_profile_id) REFERENCES contractor_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE applications (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference    VARCHAR(40) NOT NULL,
  user_id      INT UNSIGNED NOT NULL,
  role         ENUM('Contractor','Client') NOT NULL,
  status       ENUM('Pending Review','Changes Requested','Active','Rejected') NOT NULL DEFAULT 'Pending Review',
  review_note  TEXT NULL,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at  DATETIME NULL,
  reviewed_by  INT UNSIGNED NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_app_ref (reference),
  KEY ix_app_user (user_id),
  CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE documents (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  owner_id         INT UNSIGNED NOT NULL,
  application_id   INT UNSIGNED NULL,
  doc_type         VARCHAR(60)  NOT NULL,
  original_name    VARCHAR(255) NOT NULL,
  storage_path     VARCHAR(255) NOT NULL,
  mime_type        VARCHAR(100) NOT NULL,
  size             INT UNSIGNED NOT NULL,
  status           VARCHAR(20)  NOT NULL DEFAULT 'Uploaded',
  resend_requested TINYINT(1)   NOT NULL DEFAULT 0,
  resend_reason    VARCHAR(1000) NULL,
  expires_at       DATE NULL,
  uploaded_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_doc_app (application_id),
  KEY ix_doc_owner (owner_id),
  CONSTRAINT fk_doc_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_doc_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE review_actions (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  application_id INT UNSIGNED NOT NULL,
  editor_id      INT UNSIGNED NOT NULL,
  decision       ENUM('Approve','Request Changes','Reject') NOT NULL,
  note           TEXT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_ra_app (application_id),
  CONSTRAINT fk_ra_app FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  CONSTRAINT fk_ra_editor FOREIGN KEY (editor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE tenders (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference       VARCHAR(40)  NOT NULL,
  client_id       INT UNSIGNED NOT NULL,
  title           VARCHAR(500) NULL,
  category        VARCHAR(60)  NULL,
  budget_etb      DECIMAL(18,2) NULL,
  deadline        DATETIME NULL,
  location        VARCHAR(255) NULL,
  description     TEXT NULL,
  materials       TEXT NULL,
  specifications  TEXT NULL,
  other_requirements TEXT NULL,
  bidding_mode    VARCHAR(40)  NOT NULL DEFAULT 'Public Open Bidding',
  min_grade       TINYINT UNSIGNED NULL,
  duration_months DECIMAL(5,1) NULL,
  requirements    LONGTEXT NULL,
  status          ENUM('Draft','Open','Closed','Awarded','Cancelled') NOT NULL DEFAULT 'Draft',
  published_at    DATETIME NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_tender_ref (reference),
  KEY ix_tender_client (client_id),
  KEY ix_tender_status (status, deadline),
  CONSTRAINT fk_tender_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE tender_invitations (
  tender_id     INT UNSIGNED NOT NULL,
  contractor_id INT UNSIGNED NOT NULL,
  invited_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (tender_id, contractor_id),
  CONSTRAINT fk_inv_tender FOREIGN KEY (tender_id) REFERENCES tenders(id) ON DELETE CASCADE,
  CONSTRAINT fk_inv_user FOREIGN KEY (contractor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bids (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference       VARCHAR(40) NOT NULL,
  tender_id       INT UNSIGNED NOT NULL,
  contractor_id   INT UNSIGNED NOT NULL,
  amount_etb      DECIMAL(18,2) NOT NULL,
  duration_months DECIMAL(5,1)  NOT NULL,
  status          ENUM('Under Review','Shortlisted','Won','Lost','Withdrawn') NOT NULL DEFAULT 'Under Review',
  submitted_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_bid_ref (reference),
  UNIQUE KEY uq_one_bid (tender_id, contractor_id),
  CONSTRAINT fk_bid_tender FOREIGN KEY (tender_id) REFERENCES tenders(id) ON DELETE CASCADE,
  CONSTRAINT fk_bid_user FOREIGN KEY (contractor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE awards (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tender_id  INT UNSIGNED NOT NULL,
  bid_id     INT UNSIGNED NOT NULL,
  client_id  INT UNSIGNED NOT NULL,
  note       TEXT NULL,
  awarded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_award_tender (tender_id),
  CONSTRAINT fk_award_tender FOREIGN KEY (tender_id) REFERENCES tenders(id) ON DELETE CASCADE,
  CONSTRAINT fk_award_bid FOREIGN KEY (bid_id) REFERENCES bids(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE notifications (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  category   ENUM('Deadline Reminder','Status Changes','Award Result','Changes Requested') NOT NULL,
  title      VARCHAR(255) NOT NULL,
  body       TEXT NOT NULL,
  read_at    DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_notif_user (user_id, read_at),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE notification_preferences (
  user_id            INT UNSIGNED NOT NULL,
  email_alerts       TINYINT(1) NOT NULL DEFAULT 1,
  deadline_reminders TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_pref_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
