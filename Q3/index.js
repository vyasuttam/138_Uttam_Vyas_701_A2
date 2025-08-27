const express = require('express');
const session = require('express-session');
const { createClient } = require('redis');

const connectRedis = require('connect-redis');

const RedisStore = connectRedis.RedisStore; 

const app = express();
const PORT = 8000;

const redisClient = createClient({
  legacyMode: true,
  url: 'redis://127.0.0.1:6379', 
});
redisClient.connect().catch(console.error);

app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    store: new RedisStore({ client: redisClient }),
    secret: 'mySecretKey',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 1000 * 60 * 60 }, 
  })
);

app.get('/', (req, res) => {
  if (req.session.loggedIn) {
    res.send(`
      <h1>Welcome, ${req.session.username}!</h1></br>
      <h1>Login application with redis session store.</h1>
      <a href="/logout">Logout</a>
    `);
  } else {
    res.send(`
      <h1>Login</h1>
      <form method="POST" action="/login">
        <input name="username" placeholder="Username" required />
        <br />
        <input type="password" name="password" placeholder="Password" required />
        <br />
        <button type="submit">Login</button>
      </form>
    `);
  }
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username === 'uttam' && password === 'uttam123') {
    req.session.loggedIn = true;
    req.session.username = username;

    req.session.save((err) => {
      if (err) {
        return res.status(500).send('Session save error');
      }
      res.redirect('/');
    });
  } else {
    res.send('<h1>Invalid username or password</h1><a href="/">Try again</a>');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.send('Error logging out');
    }
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
