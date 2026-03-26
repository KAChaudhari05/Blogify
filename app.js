require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const Blog = require('./models/blog');

const UserRoute = require('./routes/user');
const BlogRoute = require('./routes/blog');

const { checkForAuthenticationCookie } = require('./middlewares/authentication');

const app = express();
const PORT = process.env.PORT || 8000;

app.set('view engine', "ejs");//method that configure the app to use ejs
app.set('views', path.resolve("./views"));//path for views for which path module is require

app.use(express.urlencoded({extended:false}));
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.use(async(req,res,next)=>{
    await connectDB(); 
    next();
})

app.get('/', async (req, res) => {

    const allBlogs = await Blog.find({});
    res.render("homepage", {
        user: req.user,
        blogs: allBlogs,
    });
});

app.use('/user',UserRoute);
app.use('/blog',BlogRoute);

app.listen(PORT,()=> console.log(`Server Started at PORT ${PORT}`));

module.exports = app;