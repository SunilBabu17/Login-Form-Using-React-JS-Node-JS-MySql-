const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const app = express();
const port = 3000;
app.use(cors())
app.use(express.json())
app.use("/uploads", express.static("uploads"));


const db = mysql.createConnection(
    {
        host : 'localhost',
        user : 'root',
        password : 'Sunil1310@',
        database : 'employeedetails'
    }
)

db.connect( (err) => {
    if(err){
        console.log("Error connecting Database" + err.message)
        return
    }
    console.log("Db Connected")
});

app.listen(port, () => {
    console.log("Server is running")
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); 
  },
  filename: (req, file, cb) => {
    const uploadPath = "uploads";
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext);
    const date = new Date().toISOString().split("T")[0];

    // Always prefix with date from the start
    let filename = `${date}-${base}${ext}`;
    let count = 1;

    // If duplicate exists, append a counter
    while (fs.existsSync(path.join(uploadPath, filename))) {
      filename = `${date}-${base}(${count})${ext}`;
      count++;
    }

    cb(null, filename);
  },
});

const upload = multer({ storage });

app.post("/employee", upload.single("resume"), (req, res) => {
  const file = req.file;       
  const data = req.body;      

  const {
    name,
    email,
    phone,
    gender,
    dept,
    designation,
    joiningDate,
    address,
  } = data;

  const filePath = file ? file.path : null;

  const sql = `
    INSERT INTO employee 
    (name,email,phone,gender,dept,designation,joiningDate,address,resume)
    VALUES (?,?,?,?,?,?,?,?,?)
  `;

  db.query(
    sql,
    [
      name,
      email,
      phone,
      gender,
      dept,
      designation,
      joiningDate,
      address,
      filePath,
    ],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ message: "User Created successfully" });
    }
  );
});