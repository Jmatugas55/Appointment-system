import express from "express";
import mysql from "mysql2";
import bcrypt from "bcryptjs";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";

// Needed for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// ===== DB Connection =====
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "appointment_system",
});

// at the top of your backend file
const JWT_SECRET = "mysecretkey"; // hardcoded, must match the token you create

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(403).json({ error: "No token provided" });

  // use the imported jwt, no require needed
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Invalid token" });
    req.user = user; // attach user info to request
    next();
  });
}



// Storage for profile pictures
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads/")); // uploads folder in backend root
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // unique filename
  },
});

const upload = multer({ storage });

// ===== Serve uploaded images =====
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// ===== CREATE (Register User) =====
app.post("/api/users", async (req, res) => {
  const { full_name, email, password, role } = req.body;
  if (!full_name || !email || !password || !role) {
    return res.status(400).json({ message: "All fields required" });
  }

  try {
    // 🔑 Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)";
    db.query(sql, [full_name, email, hashedPassword, role], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ message: "Email already exists" });
        }
        return res.status(500).json({ message: err.message });
      }
      res
        .status(201)
        .json({ message: "User created", user_id: result.insertId });
    });
  } catch (e) {
    res.status(500).json({ message: "Error registering user" });
  }
});

// ===== READ (Get All Users) =====
app.get("/api/users", (req, res) => {
  const role = req.query.role;
  let sql = "SELECT user_id, full_name, email, role, created_at FROM users";
  const params = [];

  if (role) {
    sql += " WHERE role = ?";
    params.push(role);
  }

  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});


// ===== READ (Single User) =====
app.get("/api/users/:id", (req, res) => {
  db.query(
    "SELECT user_id, full_name, email, role, created_at FROM users WHERE user_id = ?",
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: err.message });
      if (rows.length === 0) return res.status(404).json({ message: "User not found" });
      res.json(rows[0]);
    }
  );
});

// ===== UPDATE (Edit User) =====
app.put("/api/users/:id", (req, res) => {
  const { full_name, email, role } = req.body;
  const sql = "UPDATE users SET full_name=?, email=?, role=? WHERE user_id=?";
  db.query(sql, [full_name, email, role, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: "User updated" });
  });
});

// ===== DELETE (Remove User) =====
app.delete("/api/users/:id", (req, res) => {
  db.query("DELETE FROM users WHERE user_id=?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: "User deleted" });
  });
});

// ===== LOGIN =====
// ===== LOGIN =====
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    if (results.length === 0)
      return res.status(400).json({ message: "User not found" });

    const user = results[0];

    // 🔑 Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    // generate JWT
    const token = jwt.sign(
      { user_id: user.user_id, role: user.role },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ message: "Login successful", user, token });
  });
});


// ================================= staff profile ====================================
app.post("/api/staff", upload.single("profile_picture"), function (req, res) {
  const specialty = req.body.specialty;
  const contact_number = req.body.contact_number;
  const address = req.body.address;
  const description = req.body.description;
  const available = req.body.available || 1;
  const user_id = req.body.user_id;
  const profile_picture = req.file ? req.file.filename : null;

  const sql = `
    INSERT INTO staff (user_id, specialty, contact_number, address, description, available, profile_picture)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [user_id, specialty, contact_number, address, description, available, profile_picture],
    function (err, result) {
      if (err) {
        console.error("Error creating staff profile:", err);
        return res.status(500).json({ message: "Error creating staff profile", error: err.sqlMessage });
      }
      res.status(201).json({ message: "Profile created successfully!", staff_id: result.insertId });
    }
  );
});

app.post("/api/staffs", upload.single("profile_picture"), function (req, res) {
  const specialty = req.body.specialty;
  const contact_number = req.body.contact_number;
  const address = req.body.address;
  const description = req.body.description;
  const available = req.body.available || 1;
  const user_id = req.body.user_id;
  const profile_picture = req.file ? req.file.filename : null;

  const sql = `
    INSERT INTO staff (user_id, specialty, contact_number, address, description, available, profile_picture)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [user_id, specialty, contact_number, address, description, available, profile_picture],
    function (err, result) {
      if (err) {
        console.error("Error creating staff profile:", err);
        return res.status(500).json({ message: "Error creating staff profile", error: err.sqlMessage });
      }
      res.status(201).json({ message: "Profile created successfully!", staff_id: result.insertId });
    }
  );
});


// ===== Fetch profile by user_id =====
app.get("/api/staff/user/:user_id", (req, res) => {
  const sql = "SELECT * FROM staff WHERE user_id = ?";
  db.query(sql, [req.params.user_id], (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    if (results.length === 0) return res.status(404).json(null);
    res.json(results[0]);
  });
});

app.put("/api/staff/:staff_id", upload.single("profile_picture"), (req, res) => {
  const { specialty, contact_number, address, description, available } = req.body;
  const profile_picture = req.file ? req.file.filename : null;

  let sql = `
    UPDATE staff 
    SET specialty = ?, contact_number = ?, address = ?, description = ?,  available = ?
  `;
  let params = [
    specialty ?? null,
    contact_number ?? null,
    address ?? null,
    description ?? null,
    available ?? 1, // default to 1 if not provided
  ];

  if (profile_picture) {
    sql += `, profile_picture = ?`;
    params.push(profile_picture);
  }

  sql += ` WHERE staff_id = ?`;
  params.push(req.params.staff_id);

  db.query(sql, params, (err, result) => {
    if (err) {
      console.error("SQL Error:", err); // log full error
      return res.status(500).json({ error: err.sqlMessage });
    }
    res.json({ message: "Staff profile updated successfully" });
  });
});

app.get("/api/staff", (req, res) => {
  const sql = `
    SELECT s.staff_id, s.specialty, s.contact_number, s.address, s.description, s.available, s.profile_picture,
           u.user_id, u.full_name,
           sv.service_id, sv.service_name
    FROM staff s
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN services sv ON sv.service_name = s.specialty
    WHERE u.role = 'staff'
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json(results);
  });
});


// ===== Get single staff by ID =====
app.get("/api/staff/:id", (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM staff WHERE staff_id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    if (result.length === 0) return res.status(404).json({ error: "Staff not found" });
    res.json(result[0]);
  });
});


// ===== Delete staff =====
app.delete("/api/staff/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM staff WHERE staff_id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message: "Staff deleted" });
  });
});


//====================================== client ====================================

// Get all clients (with user full name)
app.get("/api/clients", (req, res) => {
  const sql = `
    SELECT c.*, u.full_name, u.email, u.password
    FROM clients c
    JOIN users u ON c.user_id = u.user_id
  `;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json(result);
  });
});

// Get client by user_id
app.get("/api/clients/user/:user_id", (req, res) => {
  const sql = `
    SELECT c.*, u.full_name, u.email, u.password
    FROM clients c
    JOIN users u ON c.user_id = u.user_id
    WHERE c.user_id = ?
  `;
  db.query(sql, [req.params.user_id], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    if (result.length === 0) return res.status(404).json({ error: "Client not found" });
    res.json(result[0]);
  });
});


app.post("/api/clients", upload.single("profile_picture"), (req, res) => {
  const { user_id, contact_number, address, date_of_birth, gender } = req.body;
  const profile_picture = req.file ? req.file.filename : null;

  const sql = `
    INSERT INTO clients (user_id, contact_number, address, date_of_birth, gender, profile_picture)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [user_id, contact_number, address, date_of_birth, gender, profile_picture], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });

    // Fetch the newly added client with full_name
    db.query(
      `SELECT c.*, u.full_name 
       FROM clients c 
       JOIN users u ON c.user_id = u.user_id 
       WHERE c.client_id = ?`,
      [result.insertId],
      (err2, rows) => {
        if (err2) return res.status(500).json({ error: err2.sqlMessage });
        res.json(rows[0]);
      }
    );
  });
});

app.put("/api/clients/:id", upload.single("profile_picture"), (req, res) => {
  const { full_name, email, password, contact_number, address, date_of_birth, gender, user_id } = req.body;
  const profile_picture = req.file ? req.file.filename : null;
  let sqlClient = `
    UPDATE clients 
    SET contact_number=?, address=?, date_of_birth=?, gender=?
  `;
  let paramsClient = [contact_number, address, date_of_birth, gender];

  if (profile_picture) {
    sqlClient += `, profile_picture=?`;
    paramsClient.push(profile_picture);
  }

  sqlClient += " WHERE client_id=?";
  paramsClient.push(req.params.id);

  db.query(sqlClient, paramsClient, (err) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    if (full_name, email, password && user_id) {
      const sqlUser = `UPDATE users SET full_name=?, email=?, password=? WHERE user_id=?`;
      db.query(sqlUser, [full_name, email, password, user_id], (err2) => {
        if (err2) return res.status(500).json({ error: err2.sqlMessage });
        res.json({ message: "Client and user updated successfully" });
      });
    } else {
      res.json({ message: "Client updated successfully (no name change)" });
    }
  });
});


// Delete client
app.delete("/api/clients/:id", (req, res) => {
  db.query("DELETE FROM clients WHERE client_id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message: "Client deleted successfully" });
  });
});

// ================================= services =====================================
app.get("/api/services", (req, res) => {
  db.query("SELECT * FROM services", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// Get service by ID
app.get("/api/services/:id", (req, res) => {
  db.query(
    "SELECT * FROM services WHERE service_id = ?",
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json(results[0]);
    }
  );
});

// Create service
app.post("/api/services", (req, res) => {
  const { service_name, description, duration, price } = req.body;
  db.query(
    "INSERT INTO services (service_name, description, duration, price) VALUES (?, ?, ?, ?)",
    [service_name, description, duration, price],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ id: result.insertId, ...req.body });
    }
  );
});

// Update service
app.put("/api/services/:id", (req, res) => {
  const { service_name, description, duration, price } = req.body;
  db.query(
    "UPDATE services SET service_name=?, description=?, duration=?, price=? WHERE service_id=?",
    [service_name, description, duration, price, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Service updated successfully" });
    }
  );
});

// Delete service
app.delete("/api/services/:id", (req, res) => {
  db.query(
    "DELETE FROM services WHERE service_id = ?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Service deleted successfully" });
    }
  );
});

//====================================== appointment =============================================
app.post("/api/appointments", (req, res) => {
  const { client_id, staff_id, service_id, appointment_date, appointment_time, location,  message, status } = req.body;

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment_date)) {
    return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD" });
  }

  // First, get the client's actual client_id from clients table
  const getClientQuery = `SELECT client_id FROM clients WHERE user_id = ?`;
  db.query(getClientQuery, [client_id], (err, clientResult) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    if (clientResult.length === 0)
      return res.status(400).json({ error: "Client profile not found. Please complete your client profile first." });

    const actualClientId = clientResult[0].client_id;

    // Staff check
    const checkStaff = `SELECT * FROM staff WHERE staff_id = ?`;
    db.query(checkStaff, [staff_id], (err, staffResult) => {
      if (err) return res.status(500).json({ error: err.sqlMessage });
      if (staffResult.length === 0)
        return res.status(400).json({ error: "Staff does not exist" });

      // Service check
      const checkService = `SELECT * FROM services WHERE service_id = ?`;
      db.query(checkService, [service_id], (err, serviceResult) => {
        if (err) return res.status(500).json({ error: err.sqlMessage });
        if (serviceResult.length === 0)
          return res.status(400).json({ error: "Service does not exist" });

        // Insert appointment
        const sql = `
          INSERT INTO appointments
          (client_id, staff_id, service_id, appointment_date, appointment_time, location, message, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        db.query(
          sql,
          [
            actualClientId, // ✅ use actual client_id from clients table
            staff_id,
            service_id,
            appointment_date,
            appointment_time,
            location,
            message,
            status || "scheduled",
          ],
          (err, result) => {
            if (err) return res.status(500).json({ error: err.sqlMessage });
            res.json({ message: "Appointment created", appointment_id: result.insertId });
          }
        );
      });
    });
  });
});

app.get("/api/admin/appointments", (req, res) => {
  const sql = `
    SELECT 
      a.appointment_id,
      cu.full_name AS client_name,
      c.profile_picture AS client_picture,
      su.full_name AS staff_name,
      st.profile_picture AS staff_picture,   -- ✅ added
      se.service_name,
      a.appointment_date,
      a.appointment_time,
      a.location,
      a.message,
      a.status
    FROM appointments a
    JOIN clients c ON a.client_id = c.client_id
    JOIN users cu ON c.user_id = cu.user_id      -- client name
    JOIN staff st ON a.staff_id = st.staff_id
    JOIN users su ON st.user_id = su.user_id     -- staff name
    JOIN services se ON a.service_id = se.service_id
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json(results);
  });
});


app.get("/api/appointments", authenticateToken, (req, res) => {
  const staffUserId = req.user.user_id; // logged-in user's ID

  const sql = `
    SELECT 
    a.appointment_id,
    cu.full_name AS client_name,
    c.profile_picture AS client_picture,
    su.full_name AS staff_name,
    st.profile_picture AS staff_picture,
    se.service_name,
    a.appointment_date,
    a.appointment_time,
    a.location,
    a.message,
    a.status
  FROM appointments a
  LEFT JOIN clients c ON a.client_id = c.client_id
  LEFT JOIN users cu ON c.user_id = cu.user_id
  LEFT JOIN staff st ON a.staff_id = st.staff_id
  LEFT JOIN users su ON st.user_id = su.user_id
  LEFT JOIN services se ON a.service_id = se.service_id
  WHERE st.user_id = ?
  ORDER BY a.appointment_date DESC, a.appointment_time DESC

  `;

    db.query(sql, [staffUserId], (err, results) => {
    if (err) {
      console.error("Appointments SQL Error:", err);
      return res.status(500).json({ error: err.sqlMessage });
    }
    res.json(results);
  });
});

app.get("/api/client/appointments", authenticateToken, (req, res) => {
  const clientUserId = req.user.user_id; // logged-in client's user ID

  const sql = `
    SELECT 
      a.appointment_id,
      cu.full_name AS client_name,
      c.profile_picture AS client_picture,
      su.full_name AS staff_name,
      st.profile_picture AS staff_picture,
      se.service_name,
      a.appointment_date,
      a.appointment_time,
      a.location,
      a.message,
      a.status
    FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.client_id
    LEFT JOIN users cu ON c.user_id = cu.user_id
    LEFT JOIN staff st ON a.staff_id = st.staff_id
    LEFT JOIN users su ON st.user_id = su.user_id
    LEFT JOIN services se ON a.service_id = se.service_id
    WHERE c.user_id = ?  -- filter by logged-in client
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
  `;

  db.query(sql, [clientUserId], (err, results) => {
    if (err) {
      console.error("Client Appointments SQL Error:", err);
      return res.status(500).json({ error: err.sqlMessage });
    }
    res.json(results);
  });
});


// Update appointment status
app.put("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  let { status } = req.body;

  // Map frontend actions to actual status
  if (status === "accept") status = "completed";
  if (status === "reject") status = "canceled";

  const sql = `UPDATE appointments SET status = ? WHERE appointment_id = ?`;
  db.query(sql, [status, id], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message: "Appointment status updated" });
  });
});

app.get("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM staff WHERE appointment_id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    if (result.length === 0) return res.status(404).json({ error: "Staff not found" });
    res.json(result[0]);
  });
});


app.listen(5000, () => console.log(" Server running at http://localhost:5000"));
