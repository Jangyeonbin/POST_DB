const express = require('express');
const router = express.Router();
const db = require('../config/db');

const isLoggedIn = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    next();
};

router.get('/:id', isLoggedIn, (req, res, next) => { 
    
    console.log(`>>>>>> POST.JS /:id route hit! (id: ${req.params.id}) <<<<<<`);

    const postId = req.params.id;
    const sessionUser = req.session.user;


    const countQuery = 'UPDATE post SET count = count + 1 WHERE id = ?';
    db.query(countQuery, [postId], (err, updateResult) => {
        if (err) {
            console.error("!!!! DB ERROR (Count Query) !!!!", err);
            return next(err); 
        }


        const postQuery = `
            SELECT p.*, u.username AS author_username 
            FROM post p
            JOIN user u ON p.user_table_id = u.id
            WHERE p.id = ?`;
        
        db.query(postQuery, [postId], (err, postResult) => {
            if (err) {
                console.error("!!!! DB ERROR (Post Query) !!!!", err);
                return next(err); 
            }
            
            if (postResult.length === 0) {

                return res.redirect('/todos');
            }

            const post = postResult[0]; 

 
            const commentQuery = 'SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC';
            db.query(commentQuery, [postId], (err, commentsResult) => {
                if (err) {
                    console.error("!!!! DB ERROR (Comment Query) !!!!", err);
                    return next(err); 
                }

                const isAuthor = post.user_table_id === sessionUser.id;
                const isMaster = sessionUser.username === 'MasterUser';
                const canEdit = isAuthor || isMaster;


                console.log(">>>>>> ATTEMPTING TO RENDER... <<<<<<");
                res.render('post-detail', {
                    title: post.title,
                    user: sessionUser,
                    post: post,
                    comments: commentsResult,
                    canEdit: canEdit
                });
            });
        });
    });
});


router.post('/comment/:id', isLoggedIn, (req, res) => {
    const postId = req.params.id;
    const { comment } = req.body;
    const { id: userId, nickname } = req.session.user; 

    const query = 'INSERT INTO comments (post_id, user_id, nickname, comment) VALUES (?, ?, ?, ?)';
    db.query(query, [postId, userId, nickname, comment], (err, result) => {
        if (err) throw err;
        res.redirect('/post/' + postId);
    });
});


router.get('/edit/:id', isLoggedIn, (req, res) => {
    const postId = req.params.id;
    const sessionUser = req.session.user;

    const query = 'SELECT * FROM post WHERE id = ?';
    db.query(query, [postId], (err, result) => {
        if (err || result.length === 0) return res.redirect('/todos');

        const post = result[0];

        if (post.user_table_id !== sessionUser.id && sessionUser.username !== 'MasterUser') {
            return res.redirect('/post/' + postId);
        }

        res.render('edit-post', {
            title: 'Edit Post',
            user: sessionUser,
            post: post
        });
    });
});


router.post('/edit/:id', isLoggedIn, (req, res) => {
    const postId = req.params.id;
    const { title, content } = req.body;
    const sessionUser = req.session.user;

    const checkQuery = 'SELECT user_table_id FROM post WHERE id = ?';
    db.query(checkQuery, [postId], (err, result) => {
        if (err || result.length === 0) return res.redirect('/todos');

        const post = result[0];
        if (post.user_table_id !== sessionUser.id && sessionUser.username !== 'MasterUser') {
            return res.redirect('/post/' + postId);
        }

        const updateQuery = 'UPDATE post SET title = ?, content = ? WHERE id = ?';
        db.query(updateQuery, [title, content, postId], (err, updateResult) => {
            if (err) throw err;
            res.redirect('/post/' + postId);
        });
    });
});

router.get('/delete/:id', isLoggedIn, (req, res) => {
    const postId = req.params.id;
    const sessionUser = req.session.user;

    const checkQuery = 'SELECT user_table_id FROM post WHERE id = ?';
    db.query(checkQuery, [postId], (err, result) => {
        if (err || result.length === 0) return res.redirect('/todos');

        const post = result[0];
        if (post.user_table_id !== sessionUser.id && sessionUser.username !== 'MasterUser') {
            return res.redirect('/post/' + postId);
        }

        const deletePostQuery = 'DELETE FROM post WHERE id = ?';
        db.query(deletePostQuery, [postId], (err, postResult) => {
            if (err) throw err;
            res.redirect('/todos');
        });
    });
});

module.exports = router;