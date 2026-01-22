const mongoose = require("mongoose");
const mailSender = require("../utils/mailSender");
const emailTemplate = require("../mail/emailVerificationTemplate");

const OTPSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
    },
    otp:{
        type:String,
        required:true,
    },
    createdAt:{
        type:Date,
        default:Date.now(),
        expires:5*60,
    }
});

async function sendVerificationEmail(email,otp) {
    try {
        const mailResponse =await mailSender(email,"verification email from StudyNotion",emailTemplate(otp));
        console.log("Email sent successfully: ",mailResponse);
        
    } catch (error) {
        console.log("errror occured while sending the mails: ",error);
        throw error;
    }
}

OTPSchema.pre("save",async function(){
    	console.log("New document saved to database");
 if (this.isNew) {
		await sendVerificationEmail(this.email, this.otp);
	}

});

module.exports = mongoose.model ("OTP", OTPSchema);