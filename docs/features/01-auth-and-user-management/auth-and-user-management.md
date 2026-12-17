# Module 1: Authentication & User Management (Role-Based)

## 1. Module Overview
This module governs employee identity, secure email-based authentication, and role-based access control (RBAC). It features a dedicated reference table for **roles** where the **natural code is the primary key and foreign key**, uses **GUID/UUID** for user entity primary keys, captures staff identity (`name`, `email`, `role_code`), provides password visibility toggling, enforces rate-limiting security on authentication endpoints, and provides administrator-assisted credential management and password resets.

---

## 2. Database Schema Architecture

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"

    ROLES {
        string code PK "e.g., 'ADMIN', 'CASHIER'"
        string name "e.g., 'Administrator', 'Cashier'"
        string description
        timestamp created_at
    }

    USERS {
        uuid id PK "gen_random_uuid()"
        string name "Full employee name"
        string email UK "Login identifier"
        string password_hash "Bcrypt hash"
        string role_code FK "References roles(code)"
        boolean is_active "Default true"
        timestamp created_at
        timestamp updated_at
    }
```

---

## 3. Features & Capabilities Breakdown

1. **Email-Based Authentication with Password Visibility:** Login using an email address and password, equipped with an interactive eye-icon toggle to reveal or conceal the password.
2. **Dynamic Roles & Permissions (Reference-Driven RBAC):** Role management decoupled into a `roles` reference table with natural primary key `code`, controlling frontend route access and backend API authorizations (`ADMIN` vs. `CASHIER`).
3. **Staff Profile Management & Productivity Metrics:** Admin CRUD handling Employee Name, Email, Role (`roles.code`), and Active status, with dynamic reporting on fulfilled sales count (`orders_processed`).
4. **Rate Limiting Security Defense:** Express middleware (`backend/src/middlewares/rateLimiter.js`) limits `/login` and `/forgot-password` requests to 5 attempts per 15-minute sliding window per IP, mitigating brute-force and credential-stuffing attacks.
5. **Admin-Assisted Password Reset Workflow:** Secure credential recovery via `POST /api/v1/auth/forgot-password` which verifies registered accounts and provides store administrator contact instructions, paired with `POST /api/v1/staff/:id/reset-password` allowing administrators to issue new passwords in `Staff.jsx` (`ResetPasswordModal.jsx`).
6. **Session Memory & Route Guards:** Persists active screen state (`cc_active_screen` in `localStorage`), restores active page on browser refresh for authenticated staff, and strictly forces unauthenticated visits to the Login screen.
7. **Session Logout & Immediate Invalidation:** Securely tears down client-side JWT tokens and clears session state across both Backoffice and POS Terminal headers.

---

## 4. User Stories & Acceptance Criteria

```mermaid
flowchart TD
    subgraph LoginFlow["Login Flow"]
        EnterEmail[Enter Email & Password] --> EyeToggle[Optional: Click Eye Icon to Preview]
        EyeToggle --> SubmitLogin[Click Sign In]
        SubmitLogin --> CheckRateLimit{Rate Limit <= 5 / 15m?}
        CheckRateLimit -- No --> ShowRateErr["Show 429 Too Many Attempts Error"]
        CheckRateLimit -- Yes --> ValidateCreds{Credentials Valid & Active?}
        ValidateCreds -- No --> ShowAuthErr["Show friendly error message"]
        ValidateCreds -- Yes --> IssueToken[Issue JWT Token & Redirect by Role]
    end

    subgraph PasswordRecoveryFlow["Forgot Password Assistance Flow"]
        ForgotClick[Click 'Forgot Password?'] --> OpenModal[Open ForgotPasswordModal]
        OpenModal --> InputEmail[Enter Registered Staff Email]
        InputEmail --> VerifyStaff{Account Exists in DB?}
        VerifyStaff -- No --> StaffNotFound["Show friendly not found error"]
        VerifyStaff -- Yes --> ShowAdminContact["Display Administrator Contact & Reset Steps"]
        ShowAdminContact --> AdminResets[Store Admin Sets New Password via Staff Access Control]
    end
```

---

### `US-AUTH-01`: Email-Based Login with Password Visibility Toggle
- **User Story:**  
  *As an employee, I want to sign in using my email and password—with the option to toggle password visibility—so that I can verify what I typed and securely access the system.*

- **Validation Rules:**
  - **Email:** Required; must match standard email format (`name@domain.com`).
  - **Password:** Required; cannot be blank.

- **Acceptance Criteria (`US-AUTH-01`):**
  - **AC-01.1:** The login form features fields for `Email Address` and `Password`, an interactive **eye icon** inside the password input, and a `Sign In` button.
  - **AC-01.2:** Clicking the **eye icon** toggles the password input type dynamically between `password` (dots/bullets) and `text` (visible characters).
  - **AC-01.3:** If the email field is empty or improperly formatted:
    - **Validation Error:** *"Please enter a valid email address (e.g., name@company.com)."*
  - **AC-01.4:** If the password field is left blank:
    - **Validation Error:** *"Please enter your password."*
  - **AC-01.5:** If credentials do not match or the user is not found:
    - **Authentication Error:** *"Invalid email or password. Please verify your credentials."*
  - **AC-01.6:** If the account has been marked inactive (`is_active = false`):
    - **Account Status Error:** *"This account has been deactivated. Please contact your manager."*
  - **AC-01.7:** Upon successful verification:
    - Users with role `ADMIN` are redirected to `/dashboard`.
    - Users with role `CASHIER` are redirected directly to `/pos`.
  - **AC-01.8:** If more than 5 attempts occur within a 15-minute window from the same IP:
    - **Security Error (HTTP 429):** *"Too many login attempts from this IP address. Please wait 15 minutes before trying again."*

---

### `US-AUTH-02`: Role-Based Access Control (RBAC) via Reference Table Codes
- **User Story:**  
  *As an administrator, I want system privileges controlled by the `role_code` reference table, so that cashiers are restricted to sales screens while administrators can manage the entire store.*

- **Validation Rules:**
  - `role_code` must match an existing primary key in `roles` (`'ADMIN'`, `'CASHIER'`).

- **Acceptance Criteria (`US-AUTH-02`):**
  - **AC-02.1:** The database contains a `roles` table seeded with default role codes: `'ADMIN'` and `'CASHIER'`.
  - **AC-02.2:** When a user with `role_code = 'CASHIER'` logs in:
    - Administrative navigation items (*Dashboard, Staff, Settings, Suppliers*) are restricted.
    - Cashiers operate primarily on *POS Register Terminal* and *Sales History*.
  - **AC-02.3:** All backend administrative routes enforce Express middleware checking `req.user.role_code === 'ADMIN'`. Unauthorized API calls return `HTTP 403 Forbidden` with:
    - **API Error Message:** *"Forbidden: You do not have permission to access this resource."*

---

### `US-AUTH-03`: Staff Account Management (Admin CRUD)
- **User Story:**  
  *As an administrator, I want to create and manage staff accounts with UUID identifiers, full name, email, password, and assigned role, so that all employee accounts are maintained securely.*

- **Validation Rules:**
  - **Name:** Required, 2 to 100 characters.
  - **Email:** Required, unique across all users, valid email structure.
  - **Role Code:** Required; must match a valid `code` from the `roles` table (`'ADMIN'` or `'CASHIER'`).
  - **Password:** Minimum 8 characters.

- **Acceptance Criteria (`US-AUTH-03`):**
  - **AC-03.1:** Navigating to `/staff` displays all employee records showing `Name`, `Email`, `Role Badge`, `Orders Fulfilled`, `Status`, and actions via Kebab menu.
  - **AC-03.2:** If an entered email already belongs to an existing user:
    - **Validation Error:** *"A user with this email address already exists."*
  - **AC-03.3:** If the initial password is less than 8 characters:
    - **Validation Error:** *"Password must be at least 8 characters long."*
  - **AC-03.4:** Upon successful creation:
    - User is saved with UUID primary key and hashed password via `bcryptjs`.
    - **Success Message:** *"Staff member created successfully."*
  - **AC-03.5:** Admins can edit existing details (`Name`, `Role Code`, `Active Status`) via `StaffDrawer.jsx`.
  - **AC-03.6:** Admins can reset any employee's password directly via `ResetPasswordModal.jsx` (`POST /api/v1/staff/:id/reset-password`).

---

### `US-AUTH-04`: Password Assistance & Recovery Guidance
- **User Story:**  
  *As an employee who forgot my password, I want an interactive assistance modal with clear recovery instructions, so that I can contact management and regain access.*

- **Acceptance Criteria (`US-AUTH-04`):**
  - **AC-04.1:** The login screen provides a `"Forgot password?"` link which opens `ForgotPasswordModal.jsx`.
  - **AC-04.2:** User submits their registered email:
    - If found: Returns confirmation with the store administrator's contact email and supervisor recovery steps.
    - If not found: Returns: *"No staff account found for '{email}'. Please check the spelling or ask your administrator."*
  - **AC-04.3:** For testing and educational deployments, the modal provides one-click demo account credential autofill buttons.

---

### `US-AUTH-05`: Session Logout & Route State Persistence
- **User Story:**  
  *As an employee, I want to securely log out at the end of my shift, so that no one else can perform transactions under my account.*

- **Acceptance Criteria (`US-AUTH-05`):**
  - **AC-05.1:** A prominent `Log Out` button is accessible in the sidebar footer and directly in the POS Register top bar (`PosShell.jsx`).
  - **AC-05.2:** Clicking `Log Out` clears `copper_crema_token`, `copper_crema_user`, and `cc_active_screen` from `localStorage`, immediately transitioning view state to `Login`.
  - **AC-05.3:** When authenticated, refreshing the browser retains the exact active screen without unexpectedly jumping to the register.

---

## 5. Database Schema Relational Specification

```sql
-- 1. Create Reference Table: Roles (Natural Code is Primary Key)
CREATE TABLE IF NOT EXISTS roles (
    code VARCHAR(30) PRIMARY KEY,      -- 'ADMIN', 'CASHIER'
    name VARCHAR(50) NOT NULL,          -- 'Administrator', 'Cashier'
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO roles (code, name, description) VALUES 
('ADMIN', 'Administrator', 'Full administrative and operational access'),
('CASHIER', 'Cashier', 'Front-of-house checkout and sales operations only')
ON CONFLICT (code) DO NOTHING;

-- 2. Create Users Table (UUID Primary Key, referencing Roles)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_code VARCHAR(30) NOT NULL REFERENCES roles(code),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
```
