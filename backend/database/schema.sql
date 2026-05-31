-- Corporate Employee Portal - Full schema (ER diagram + report + normalization)

PRAGMA foreign_keys = ON;

-- Roles & Users (RBAC)
CREATE TABLE IF NOT EXISTS Role (
    RoleID INTEGER PRIMARY KEY AUTOINCREMENT,
    RoleName TEXT NOT NULL UNIQUE,
    Permissions TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Department (
    DeptID INTEGER PRIMARY KEY,
    DeptName TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Employee (
    EmpID INTEGER PRIMARY KEY,
    Name TEXT NOT NULL,
    Email TEXT UNIQUE NOT NULL,
    Phone TEXT,
    PasswordHash TEXT,
    DeptID INTEGER,
    FOREIGN KEY (DeptID) REFERENCES Department(DeptID)
);

CREATE TABLE IF NOT EXISTS User (
    UserID INTEGER PRIMARY KEY AUTOINCREMENT,
    Username TEXT UNIQUE NOT NULL,
    PasswordHash TEXT NOT NULL,
    RoleID INTEGER NOT NULL,
    EmpID INTEGER UNIQUE,
    Status TEXT DEFAULT 'active',
    LastLogin TEXT,
    FOREIGN KEY (RoleID) REFERENCES Role(RoleID),
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID)
);

CREATE TABLE IF NOT EXISTS Project (
    ProjID INTEGER PRIMARY KEY,
    ProjName TEXT NOT NULL,
    DeptID INTEGER,
    ManagerID INTEGER,
    DueDate TEXT,
    Status TEXT DEFAULT 'active',
    FOREIGN KEY (DeptID) REFERENCES Department(DeptID),
    FOREIGN KEY (ManagerID) REFERENCES Employee(EmpID)
);

CREATE TABLE IF NOT EXISTS Announcement (
    AnnID INTEGER PRIMARY KEY,
    AnnText TEXT NOT NULL,
    EmpID INTEGER,
    AnnDate TEXT DEFAULT (date('now')),
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID)
);

CREATE TABLE IF NOT EXISTS Payroll (
    PayrollID INTEGER PRIMARY KEY,
    EmpID INTEGER NOT NULL,
    Salary REAL NOT NULL,
    Bonus REAL DEFAULT 0,
    Deductions REAL DEFAULT 0,
    NetSalary REAL,
    PayPeriod TEXT,
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID)
);

CREATE TABLE IF NOT EXISTS LeaveRequest (
    LeaveID INTEGER PRIMARY KEY,
    EmpID INTEGER NOT NULL,
    StartDate TEXT NOT NULL,
    EndDate TEXT NOT NULL,
    LeaveType TEXT DEFAULT 'Annual',
    Status TEXT DEFAULT 'Pending',
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID)
);

CREATE TABLE IF NOT EXISTS Attendance (
    AttID INTEGER PRIMARY KEY,
    EmpID INTEGER NOT NULL,
    Date TEXT NOT NULL,
    Status TEXT NOT NULL,
    UNIQUE (EmpID, Date),
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID)
);

-- Relationship tables (report + ER)
CREATE TABLE IF NOT EXISTS WorksFor (
    EmpID INTEGER,
    DeptID INTEGER,
    PRIMARY KEY (EmpID, DeptID),
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID),
    FOREIGN KEY (DeptID) REFERENCES Department(DeptID)
);

CREATE TABLE IF NOT EXISTS WorksOn (
    EmpID INTEGER,
    ProjID INTEGER,
    PRIMARY KEY (EmpID, ProjID),
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID),
    FOREIGN KEY (ProjID) REFERENCES Project(ProjID)
);

CREATE TABLE IF NOT EXISTS Manages (
    ManagerID INTEGER,
    DeptID INTEGER,
    PRIMARY KEY (ManagerID, DeptID),
    FOREIGN KEY (ManagerID) REFERENCES Employee(EmpID),
    FOREIGN KEY (DeptID) REFERENCES Department(DeptID)
);

-- Normalized project domain (3NF / 4NF from report)
CREATE TABLE IF NOT EXISTS Client (
    ClientName TEXT PRIMARY KEY,
    ClientEmail TEXT,
    ClientAddress TEXT
);

CREATE TABLE IF NOT EXISTS NorProject (
    ProjectID TEXT PRIMARY KEY,
    ProjectName TEXT NOT NULL,
    ClientName TEXT,
    StartDate TEXT,
    EndDate TEXT,
    FOREIGN KEY (ClientName) REFERENCES Client(ClientName)
);

CREATE TABLE IF NOT EXISTS ProjectTechnology (
    ProjectID TEXT,
    Technology TEXT,
    PRIMARY KEY (ProjectID, Technology),
    FOREIGN KEY (ProjectID) REFERENCES NorProject(ProjectID)
);

CREATE TABLE IF NOT EXISTS NorWorksOn (
    EmpID INTEGER,
    ProjectID TEXT,
    PRIMARY KEY (EmpID, ProjectID),
    FOREIGN KEY (EmpID) REFERENCES Employee(EmpID),
    FOREIGN KEY (ProjectID) REFERENCES NorProject(ProjectID)
);

-- Unnormalized example (documentation / comparison)
CREATE TABLE IF NOT EXISTS OldProject (
    ProjectID TEXT PRIMARY KEY,
    ProjectName TEXT,
    ClientName TEXT,
    ClientEmail TEXT,
    ClientAddress TEXT,
    TechnologiesUsed TEXT,
    StartDate TEXT,
    EndDate TEXT,
    EmployeesAssigned TEXT
);
