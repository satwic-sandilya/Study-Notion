const User = require("../models/User");
const mailSender = require("../utils/mailSender");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

//resetPasswordToken
exports.resetPasswordToken = async (req, res) => {
    try {
        //get rmail from req body
    const email = req.body.email;
    //check user for this email, email validation
    const user = await User.findOne({ email: email });
    if (!user) {
        return res.json({
            success: false,
            message: "Your email is not registered with us"
        })
    }
    //generate token
    const token = crypto.randomUUID();
    //update user by adding token and expiration time
    const updatedDetails = await User.findOneAndUpdate(
        { email: email },
        {
            token: token,
            resetPasswordExpires: Date.now() + 5 * 60 * 1000,
        },
    {new:true});
    console.log("DETAILS", updatedDetails);
//create url
const url =`http://localhost:3000/update-password/${token}`
//send mail containing the url
await mailSender(email,"password reset link",`password reset link${url}`);
//return response
return res.json({
    success:true,
    message:"Email sent successfully , please chek email and change password"
})
    } catch (error) {
      console.log(error);
    return res.jstatus(500).json({
        success:false,
        message:"something went wrong"
    })
    }
}
//resetPassword

exports.resetPassword = async (req,res) => {
    //data fetch
    const {password, confirmPassword, token} = req.body;
    //validation
    if (password!==confirmPassword) {
        return res.json({
            success:false,
            message:"password does not match",
        })
    }
    //get userdetails from db using token
    const userDetails = await user.findOne({token:token});
    //if no entry - invalid token
    if (!userDetails) {
        return res.json({
            success:false,
            message:"token is invalid",
        })
    }
    //token time check
    if(userDetails.resetPasswordExpires <Date.now() ){
        return res.json({
            success:false,
            message:"token is expired, please regenerate your token",
        })
    }
    //hash pwd
    const hashedpassword = await bcrypt.hash(password,10);

    //password update
    await User.findOneAndUpdate(
        {token:token},
        {password:hashedpassword},
        {new:true},
    );
    //return response
    return res.status(200).json({
        success:true,
        message:"password reset successfully"
    })
}
