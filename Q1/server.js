const express = require('express');
const multer = require('multer');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const session = require('express-session');

const app = express();
const port = 8000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('uploads')); 

app.use(session({
  secret: 'mySecretKey123',
  resave: false,
  saveUninitialized: true
}));


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const fileName = Date.now() + path.extname(file.originalname);
        cb(null, fileName);
    }
});
const upload = multer({ storage: storage });

app.post('/submit', upload.array('pics', 5), (req, res) => {
    const { username, password, confirmPassword, email, gender, hobbies } = req.body;
    const errors = {};

    if (!username) errors.username = 'Username is required';
    if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    if (!email || !validateEmail(email)) errors.email = 'Invalid email address';
    if (!gender) errors.gender = 'Gender is required';
    if (!hobbies || (Array.isArray(hobbies) && hobbies.length === 0)) errors.hobbies = 'At least one hobby must be selected';
    if (req.files.length > 5) errors.pics = 'You can upload a maximum of 5 pictures';

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ success: false, errors });
    }

    const uploadedImages = req.files.map(file => `<img src="/${file.filename}" alt="uploaded image" width="100">`).join(' ');

 
    req.session.userData = { username, email, gender, hobbies, files: req.files };
    res.json({ success: true });
    
});

app.get('/success', (req, res) => {
  const { username, email, gender, hobbies, files } = req.session.userData || {};
  if (!username) return res.send("No data found, please register again.");

  const uploadedImages = files.map(f => `<img src="/${f.filename}" width="100">`).join(" ");

  res.send(`
    <h1>Registration Successful</h1>
    <table border="1">
      <tr><td>Username</td><td>${username}</td></tr>
      <tr><td>Email</td><td>${email}</td></tr>
      <tr><td>Gender</td><td>${gender}</td></tr>
      <tr><td>Hobbies</td><td>${Array.isArray(hobbies) ? hobbies.join(", ") : hobbies}</td></tr>
      <tr><td>Uploaded Images</td><td>${uploadedImages}</td></tr>
    </table>
  `);
});
function validateEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
}


const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
