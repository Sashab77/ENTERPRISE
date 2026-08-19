-- Enterprise Holdings DB schema for Phase 1 (MySQL-compatible)
-- Tables: Sectors, Branches, Roles, Employees, EmployeeAttachments, EmployeeHistory,
-- Payroll, Payslips, Attendance, Leaves, Orders, Invoices, Reports

-- Use a dedicated database
CREATE DATABASE IF NOT EXISTS enterprise_hq CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE enterprise_hq;

-- Sectors
CREATE TABLE IF NOT EXISTS sectors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Branches
CREATE TABLE IF NOT EXISTS branches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sector_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  address TEXT,
  manager_employee_id INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_branch_sector_name (sector_id, name),
  FOREIGN KEY (sector_id) REFERENCES sectors(id) ON DELETE RESTRICT
);

-- Roles
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sequence tracker for employee numbers per sector-branch
CREATE TABLE IF NOT EXISTS employee_seq (
  sector_id INT NOT NULL,
  branch_id INT NOT NULL,
  last_seq INT NOT NULL DEFAULT 0,
  PRIMARY KEY (sector_id, branch_id),
  FOREIGN KEY (sector_id) REFERENCES sectors(id) ON DELETE CASCADE,
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
);

-- Employees
CREATE TABLE IF NOT EXISTS employees (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_number VARCHAR(32) UNIQUE,
  sector_id INT NOT NULL,
  branch_id INT NOT NULL,
  role_id INT NULL,
  salary DECIMAL(14,2) DEFAULT 0.00,
  first_name VARCHAR(120) NOT NULL,
  last_name VARCHAR(120) NOT NULL,
  national_id VARCHAR(100) NOT NULL UNIQUE,
  date_of_birth DATE,
  hire_date DATE DEFAULT CURRENT_DATE,
  status ENUM('active','suspended','terminated','on_leave') DEFAULT 'active',
  bank_name VARCHAR(150),
  bank_account_number VARCHAR(60),
  bank_branch VARCHAR(100),
  photo_path VARCHAR(512),
  id_scan_path VARCHAR(512),
  cv_path VARCHAR(512),
  certificates JSON,
  police_clearance_path VARCHAR(512),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (sector_id) REFERENCES sectors(id) ON DELETE RESTRICT,
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
);

-- Employee attachments (support multiple files per type)
CREATE TABLE IF NOT EXISTS employee_attachments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id BIGINT NOT NULL,
  type ENUM('photo','id_scan','cv','certificate','police_clearance','other') NOT NULL,
  file_path VARCHAR(1024) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Employee lifecycle history
CREATE TABLE IF NOT EXISTS employee_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id BIGINT NOT NULL,
  action ENUM('hire','transfer','promotion','demotion','suspension','termination','rehire') NOT NULL,
  from_branch_id INT,
  to_branch_id INT,
  from_role_id INT,
  to_role_id INT,
  requested_by BIGINT DEFAULT NULL,
  approved_by BIGINT DEFAULT NULL,
  status ENUM('pending','approved','declined') DEFAULT 'approved',
  approval_notes TEXT,
  effective_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (from_branch_id) REFERENCES branches(id) ON DELETE SET NULL,
  FOREIGN KEY (to_branch_id) REFERENCES branches(id) ON DELETE SET NULL,
  FOREIGN KEY (from_role_id) REFERENCES roles(id) ON DELETE SET NULL,
  FOREIGN KEY (to_role_id) REFERENCES roles(id) ON DELETE SET NULL
);

-- Payroll
CREATE TABLE IF NOT EXISTS payroll (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id BIGINT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  gross_amount DECIMAL(14,2) DEFAULT 0.00,
  deductions DECIMAL(14,2) DEFAULT 0.00,
  net_amount DECIMAL(14,2) DEFAULT 0.00,
  status ENUM('calculated','approved','paid') DEFAULT 'calculated',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Payslips
CREATE TABLE IF NOT EXISTS payslips (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  payroll_id BIGINT NOT NULL,
  file_path VARCHAR(1024),
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (payroll_id) REFERENCES payroll(id) ON DELETE CASCADE
);

-- Attendance
CREATE TABLE IF NOT EXISTS attendance (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id BIGINT NOT NULL,
  work_date DATE NOT NULL,
  check_in TIME NULL,
  check_out TIME NULL,
  status ENUM('present','absent','late','holiday') DEFAULT 'present',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_attendance_emp_date (employee_id, work_date),
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Leaves
CREATE TABLE IF NOT EXISTS leaves (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id BIGINT NOT NULL,
  leave_type VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('pending','approved','declined') DEFAULT 'pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_by BIGINT DEFAULT NULL,
  approved_at TIMESTAMP NULL,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(64) NOT NULL,
  branch_id INT NOT NULL,
  created_by BIGINT NOT NULL,
  status ENUM('pending','approved','declined','fulfilled') DEFAULT 'pending',
  total_amount DECIMAL(14,2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_order_number (order_number),
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES employees(id) ON DELETE SET NULL
);

-- Invoices
CREATE TABLE IF NOT EXISTS invoices (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(64) NOT NULL,
  order_id BIGINT DEFAULT NULL,
  supplier_name VARCHAR(255),
  amount DECIMAL(14,2) DEFAULT 0.00,
  status ENUM('Pending','Approved','Paid','Declined') DEFAULT 'Pending',
  processed BOOLEAN DEFAULT FALSE,
  file_path VARCHAR(1024),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_invoice_number (invoice_number),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT DEFAULT NULL,
  report_type ENUM('sales','crime','hr_notice','other') DEFAULT 'other',
  title VARCHAR(255),
  content TEXT,
  reported_by BIGINT DEFAULT NULL,
  reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL,
  FOREIGN KEY (reported_by) REFERENCES employees(id) ON DELETE SET NULL
);

-- Trigger: Automatic generation of employee_number as sector-branch-XXX
DELIMITER $$
CREATE TRIGGER trg_generate_employee_number
BEFORE INSERT ON employees
FOR EACH ROW
BEGIN
  DECLARE next_seq INT;
  -- if employee_number provided, skip generation
  IF NEW.employee_number IS NOT NULL AND NEW.employee_number <> '' THEN
    SET NEW.employee_number = NEW.employee_number;
  ELSE
    -- ensure sector and branch exist
    IF NEW.sector_id IS NULL OR NEW.branch_id IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'sector_id and branch_id are required to generate employee_number';
    END IF;
    -- lock/select sequence row
    SELECT last_seq INTO next_seq FROM employee_seq WHERE sector_id = NEW.sector_id AND branch_id = NEW.branch_id FOR UPDATE;
    IF next_seq IS NULL THEN
      -- no row exists; initialize
      INSERT INTO employee_seq (sector_id, branch_id, last_seq) VALUES (NEW.sector_id, NEW.branch_id, 1);
      SET next_seq = 1;
    ELSE
      SET next_seq = next_seq + 1;
      UPDATE employee_seq SET last_seq = next_seq WHERE sector_id = NEW.sector_id AND branch_id = NEW.branch_id;
    END IF;
    SET NEW.employee_number = CONCAT(NEW.sector_id, '-', NEW.branch_id, '-', LPAD(next_seq, 3, '0'));
  END IF;
END$$
DELIMITER ;

-- Trigger: Prevent inserting an employee whose national_id already exists (uniqueness enforced by UNIQUE constraint)
-- Additional business rule: once terminated record remains—this prevents rehire with same national_id

-- Trigger: Enforce invoice processing rules
DELIMITER $$
CREATE TRIGGER trg_invoices_before_insert
BEFORE INSERT ON invoices
FOR EACH ROW
BEGIN
  IF NEW.processed = TRUE THEN
    IF NEW.status <> 'Paid' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Processed invoices must have status = Paid';
    END IF;
  END IF;
END$$
DELIMITER ;

DELIMITER $$
CREATE TRIGGER trg_invoices_before_update
BEFORE UPDATE ON invoices
FOR EACH ROW
BEGIN
  -- If invoice becomes processed, require status = Paid
  IF NEW.processed = TRUE AND NEW.status <> 'Paid' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Processed invoices must have status = Paid';
  END IF;
  -- Keep processed flag in sync with status
  IF NEW.status = 'Paid' THEN
    SET NEW.processed = TRUE;
  END IF;
END$$
DELIMITER ;

-- Indexes for common queries
CREATE INDEX idx_employees_sector_branch ON employees(sector_id, branch_id);
CREATE INDEX idx_payroll_employee_period ON payroll(employee_id, period_start, period_end);

-- End of schema
