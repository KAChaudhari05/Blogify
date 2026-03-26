const {createHmac, randomBytes,} = require('crypto');
//createHmac = password ko hash karta hai
const {Schema, model} = require('mongoose');
const { createTokenForUser } = require('../services/authentication');

const userSchema = new Schema({
    fullName:{
        type: String,
        require: true,
    },
    email:{
        type: String,
        require: true,
        unique: true,
    },
    salt:{
        type: String,
    },
    password:{
        type: String,
        require: true,
    },
    profileImageURL:{
        type: String,
        default:'/images/userImage.png',
    },
    role:{
        type:String,
        enum:["USER","ADMIN"],
        default:"USER",
    }
},
    {timestamps:true}//adds createdAt and updatedAt fields to your documents
);

userSchema.pre("save",function(){
    const user = this;

    if(!user.isModified("password")) return;
//create salt for each user which is a screte key which is 16 digit key
//by using that key we will salt the password then update the user object
    const salt = randomBytes(16).toString("hex");
    //by using that key we will salt the password
    const hashedPassword = createHmac('sha256',salt)
        .update(user.password)
        .digest("hex");

        //update the user object
        this.salt=salt;
        this.password=hashedPassword;

});

userSchema.static('matchPasswordAndGenerateToken',async function(email,password){
    const user = await this.findOne({email});
    if(!user) throw new Error('User not found!');

    const salt = user.salt;
    const hashedPassword = user.password;

    const userProvidedHash = createHmac('sha256',salt)
        .update(password)
        .digest("hex");
    
    // console.log("Entered Password:", password);
    // console.log("Salt from DB:", salt);
    // console.log("Stored Hash:", hashedPassword);
    // console.log("Generated Hash:", userProvidedHash);

    if(hashedPassword !== userProvidedHash) throw new Error('Incorrect Password');

    const token = createTokenForUser(user);
    return token;
});

const User = model('user', userSchema);
module.exports = User;