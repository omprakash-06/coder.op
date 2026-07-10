const rateLimit = require("express-rate-limit");

const  loginLimiter = rateLimit({
    windowMs : 15*60*1000,
    max: 5,
    message : {
        success:false,
        message:"too many attemps try after 15 minute.",
    }
})

const registerLimiter = rateLimit({
    windowMs : 1*60*60*1000,
    max:5,
    message:{
        success:false,
        message:"too many wrong attams try again after 1 hour."
    }
})

module.exports = {registerLimiter,loginLimiter};