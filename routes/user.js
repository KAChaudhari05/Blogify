const {Router} = require("express");
const { rawListeners } = require("../models/user");
const User = require("../models/user");

const router = Router();

router.get('/signin',(req,res)=>{
    res.render("signin");
});

router.post('/signin',async(req,res)=>{
    const {email,password} = req.body;
    try {
        const token = await User.matchPasswordAndGenerateToken(email,password);
        return res.cookie("token",token).redirect("/");
    } catch (error) {
        console.log("REAL ERROR:", error.message);
        return res.render("signin",{
            error: "Incorrect Email or Password",
        });
    }
    
});

router.get('/signup',(req,res)=>{
    return res.render("signup");
});

router.post('/signup',async(req,res)=>{
    const {fullName,email,password} = req.body;
    await User.create({
        fullName,
        email,
        password,
    });
    return res.redirect("/");
});

router.get('/logout',(req,res)=>{
    res.clearCookie("token").redirect("/");
});


module.exports = router;