const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const db = require('./config/db'); 

const indexRouter = require('./routes/index');
const todosRouter = require('./routes/todos');
const adminRouter = require('./routes/admin');
const postRouter = require('./routes/post');

const app = express();
const port = 3000;

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(bodyParser.urlencoded({ extended: false }));
app.use(session({
    secret: 'your_secret_key',
    resave: false,
    saveUninitialized: true
}));

const staticPath = path.join(__dirname, '..', 'public');
console.log(`[Static Middleware] Serving static files from: ${staticPath}`);
app.use(express.static(staticPath));

app.use('/', indexRouter);
app.use('/todos', todosRouter);
app.use('/admin', adminRouter);
app.use('/post', postRouter);

app.use((req, res, next) => {
    console.log(`[404 Handler] Path not found: ${req.path}`);
    const error = new Error('Not Found');
    error.status = 404;
    next(error);
});

app.use((err, req, res, next) => {
    console.error("!!!!!!!!!! GLOBAL ERROR HANDLER CAUGHT AN ERROR !!!!!!!!!!");
    console.error(err.stack); 

    res.status(err.status || 500);
    res.json({
        error: {
            message: err.message,
            status: err.status
        }
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
