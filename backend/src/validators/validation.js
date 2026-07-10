const z = require("zod");

const registerSchema = z.object({
    name: z.string().min(2,"name atleast have  two character."),
    email: z.string().email("provide a valid email."),
    password: z.string().min(6,"provide valid password."),
});

const loginSchema = z.object({
    email: z.string().email("provide a valid email."),
    password : z.string().min(1,"passwor require."),
})

const updatePasswordSchema = z.object({
    currentPassword : z.string().min(6,"provide valid password."),
    newPassword : z.string().min(1,"provide valid password"),
})

module.exports = {registerSchema,loginSchema,updatePasswordSchema};