const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', (req, res) => {
    res.render('login');
});

router.get('/signup', (req, res) => {
    res.render('signup');
});

router.post('/login', (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM user WHERE username = ? AND password = ?';
    db.query(query, [username, password], (err, results) => {
        if (err) throw err;

        if (results.length > 0) {
            const user = results[0];
            req.session.user = user;
            if (user.username === 'MasterUser') {
                res.redirect('/admin');
            } else {
                res.redirect('/todos');
            }
        } else {
            res.render('login', { error: 'Invalid email or password' });
        }
    });
});

router.post('/signup', (req, res) => {
    const { nickname, username, password } = req.body;
    const query = 'INSERT INTO user (nickname, username, password) VALUES (?, ?, ?)';
    db.query(query, [nickname, username, password], (err, results) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.render('signup', { error: 'This email is already registered.' });
            }
            throw err;
        }
        res.redirect('/');
    });
});

router.get('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.redirect('/todos'); 
        }
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

module.exports = router;
