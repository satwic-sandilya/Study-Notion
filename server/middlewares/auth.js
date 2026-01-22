const jwt = require("jsonwebtoken");
require("dotenv").config();
const User = require("../models/User");

//auth
exports.auth =async (req,res,next) => {
    try {
        const token = req.cookies.token || req.body.token || req.header("Authorisation").replace("Bearer ","");

        if (!token) {
            return res.status(401).json({
                success:false,
                message:"Token is missing",
            });
        }

        //verify the token
        try {
            const decode =await jwt.verify(token,process.env.JWT_SECRET);
            console.log(decode);
            req.User =decode;
        } catch (error) {
            return res.status(401).json({
                success:false,
                message: "token is invalid"
            });
        }
        next();
    } catch (error) {
        return res.status(401).json({
            success:false,
            message:"Sonmething went wrong in validation"
        })
    }
}
//isStudent

exports.isStudent = async (req,res) => {
    try {
         if (req.User.accountType !== "Student") {
            return res.status(401).json({
                success:false,
                message:"this is a protected route for Students only"
            });
         }
         next();
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"User role cannot be verified , please try again"
        });
    }
}

//isInstructor
exports.isInstructor = async (req,res) => {
    try {
         if (req.User.accountType !== "Instructor") {
            return res.status(401).json({
                success:false,
                message:"this is a protected route for Instructors only"
            });
         }
         next();
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"User role cannot be verified , please try again"
        });
    }
}
//isAdmin
exports.isAdmin = async (req,res) => {
    try {
         if (req.User.accountType !== "Admin") {
            return res.status(401).json({
                success:false,
                message:"this is a protected route for Admin only"
            });
         }
         next();
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"User role cannot be verified , please try again"
        });
    }
}