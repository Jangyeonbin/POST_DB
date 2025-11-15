const express = require('express');
const router = express.Router();
const db = require('../config/db');


const isAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.username === 'MasterUser') {
        return next();
    }
    res.redirect('/');
};

router.get('/', isAdmin, (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const offset = (page - 1) * limit;

    const countQuery = 'SELECT COUNT(*) AS count FROM user';
    db.query(countQuery, (err, countResult) => {
        if (err) throw err;

        const totalUsers = countResult[0].count;
        const totalPages = Math.ceil(totalUsers / limit);

        const query = 'SELECT * FROM user ORDER BY careated_at DESC LIMIT ? OFFSET ?';
        db.query(query, [limit, offset], (err, results) => {
            if (err) throw err;
            res.render('admin', {
                title: 'Admin - User Management',
                user: req.session.user,
                users: results,
                currentPage: page,
                totalPages: totalPages
            });
        });
    });
});

router.post('/add', isAdmin, (req, res) => {
    const { username, password, nickname } = req.body;
    
    const query = 'INSERT INTO user (username, password, nickname) VALUES (?, ?, ?)';
    db.query(query, [username, password, nickname], (err, results) => {
        if (err) throw err;
        res.redirect('/admin');
    });
});

router.post('/update/:id', isAdmin, (req, res) => {
    const { id } = req.params;
    const { username, nickname } = req.body;
    
    const query = 'UPDATE user SET username = ?, nickname = ? WHERE id = ?';
    db.query(query, [username, nickname, id], (err, results) => {
        if (err) throw err;
        res.redirect('/admin');
    });
});


router.get('/delete/:id', isAdmin, (req, res) => {
    const { id } = req.params;
    
    const query = 'DELETE FROM user WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) throw err;
        res.redirect('/admin');
    });
});

module.exports = router;