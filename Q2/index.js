const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);

const fileStoreOptions = {
  path: './sessions',  
};

require('dotenv').config();

const app = express();
const PORT = 8000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

app.use(express.urlencoded({ extended: true }));

app.use(session({
    store: new FileStore(fileStoreOptions), 
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, maxAge: 1000 * 60 * 60 } 
}));


app.get('/', (req, res) => {
    
    console.log('Session data on /:', req.session);

    if (req.session.loggedIn) {
        return res.send(`<h1>Welcome, ${req.session.username}!</br></br></h1><a href="/logout">Logout</a>`);
    }
    res.send(`
        <h1>Login</h1>
        <form method="POST" action="/login">
        <input type="text" name="username" placeholder="Username" required /></br>
        <input type="password" name="password" placeholder="Password" required /></br>
        <button type="submit">Login</button>
        </form>
    `);
});


app.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (username === 'admin' && password === 'admin123') {
        req.session.loggedIn = true;
        req.session.username = username;

        req.session.save(err => {
            if (err) {
                console.error('Session save error:', err);
                return res.status(500).send('Internal Server Error');
            }
                return res.redirect('/');
            });

        } else {
            return res.send('<h1>Invalid Username & Password. Please try again.</h1><a href="/">Back to Login</a>');
        }
});

app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.send('Error logging out.');
        }
            res.clearCookie('connect.sid');
            console.log("session destroy");
            res.redirect('/');
    });
});


