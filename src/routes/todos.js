const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', (req, res, next) => {
    
    if (!req.session.user) {
        return res.redirect('/');
    }

    const searchQuery = req.query.search || ''; 
    const countParams = []; 
    const mainParams = [];  

    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const offset = (page - 1) * limit;


    let countQuery = 'SELECT COUNT(*) as count FROM post';
    

    if (searchQuery) {
        countQuery += ' WHERE title LIKE ?'; 
        countParams.push(`%${searchQuery}%`);
    }
    
    db.query(countQuery, countParams, (err, countResult) => {
        if (err) return next(err); 
        
        const totalTodos = countResult[0].count;
        const totalPages = Math.ceil(totalTodos / limit);

        let query = `
            SELECT p.id, p.title, p.count, p.user_table_id, u.username as author_username 
            FROM post p
            JOIN user u ON p.user_table_id = u.id`;

        if (searchQuery) {
            query += ' WHERE p.title LIKE ?'; 
            mainParams.push(`%${searchQuery}%`); 
        }
        
        query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?'; 
        mainParams.push(limit, offset); 
        
        db.query(query, mainParams, (err, results) => {
            if (err) return next(err); 
            
            res.render('todos', {
                title: 'Todo List',
                user: req.session.user,
                todos: results,
                currentPage: page,
                totalPages: totalPages,
                search: searchQuery 
            });
        });
    });
});

router.post('/', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/');
    }

    const userId = req.session.user.id;
    const { title, content } = req.body;
    
    const query = 'INSERT INTO post (user_table_id, title, content, count) VALUES (?, ?, ?, 0)';
    db.query(query, [userId, title, content], (err, results) => {
        if (err) throw err;
        res.redirect('/todos');
    });
});

module.exports = router;