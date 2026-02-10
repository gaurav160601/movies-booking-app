const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
const Auth=require("../models/auth.model");

const signup=async(req,res)=>{
    try{
       const {name ,email,password}=req.body;
       if(!name || !email || !password){
        return res.status(400).json({
            message:"Name ,email,password are required"
        });
       }

       const existing=await Auth.getUserByEmail(email);
       if(existing){
        return res.status(409).json({
            message:"EMAIL ALREADY EXISTS"
        });
       }

       const hashedPassword=await bcrypt.hash(password,10);
       const user_id=await Auth.createUser({
        name,
        email,
        hashedPassword
       });

       const token=jwt.sign(
        {user_id,email},
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN || "1d"}
       );

       res.status(201).json({
        message:"Signup Successful",
        token,
        user :{user_id,email}
       });
}catch(err){
    console.log(err);
    res.status(500).json({
        message:"Internal Erro"
    });

    }
};




const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email, password required" });
    }

    const user = await Auth.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { user_id: user.user_id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: { user_id: user.user_id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Internal Error" });
  }
};

module.exports = {
  signup,
  login
};