import { model, Model } from "mongoose";
import { ProviderEnum, RoleEnum, tokenTypeEnum } from "../../common/Enum/index.js";
import { compareHash, conflictExceptin ,  createloginCredentials,  encrypt,  generateToken,  getTokenSignature,  NotFoundException, } from "../../common/Utils/index.js";
import { UserModel ,findOne ,create} from "../../DB/index.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { Expires_In_Access, Expires_In_Refersh, TOKEN_SECRET_KEY, TOKEN_SECRET_REFERSH_KEY, TOKEN_SYSTEM_REFERSH_SECRET_KEY, TOKEN_SYSTEM_SECRET_KEY } from "../../../config/config.service.js";




export const signup = async (inputs) => {
    const {userName , email , password , phone} = inputs;
    const CheckEmailExist = await findOne({
        model:UserModel,
        Filter:{email}
    })
     if (CheckEmailExist) {
        return conflictExceptin({message:"email exist"})  
     }
       const hashedPassword = await bcrypt.hash(password, 10)


    
     const [user] = await create({
        model:UserModel,
        data:[{userName
             , email ,
            //  phone: encrypt(phone) , 
            //  password: await generateHash(password) ,
                password: hashedPassword ,
              Provider:ProviderEnum.system}]
     })
    
    return user
}


export const login = async (inputs,issuer) => {
    const { email , password} = inputs;
    const user = await findOne({
        model:UserModel,
        Filter:{email,Provider:ProviderEnum.system}
    })
     if (!user) {
        return NotFoundException({message:`not login user`}) 
     }

     const match = await compareHash(password , user.password)
     if (!match) {
        return NotFoundException({message:`invalid password`})
        
     }


    return await createloginCredentials(user ,issuer)
}

//---------------------ass13-----------------
export const isUserBanned = (user) => {
  if (!user.banUntil) return false;
  return user.banUntil > new Date();
};
export const increaseLoginAttempts = async (user) => {
  user.loginAttempts += 1;

  if (user.loginAttempts >= 5) {
    user.banUntil = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
    user.loginAttempts = 0;
  }

  await user.save();
};

export const resetLoginAttempts = async (user) => {
  user.loginAttempts = 0;
  user.banUntil = null;
  await user.save();
};




export const loginService = async ({ email, password }) => {
    const user = await userModel.findOne({ email });
    if (!user) throw new Error("User not found");

    if (user.lockUntil && user.lockUntil > Date.now()) {
        throw new Error("Account temporarily banned");
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
        user.loginAttempts += 1;
        if (user.loginAttempts >= 5) {
            user.lockUntil = new Date(Date.now() + 5 * 60 * 1000);
        }
        await user.save();
        throw new Error("Invalid password");
    }

    user.loginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    if (user.is2FAEnabled) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otpCode = await hash(otp);
        await user.save();
        await sendEmail(user.email, otp);
        return { message: "OTP sent", requires2FA: true };
    }

    return { token: generateToken({ id: user._id }) };
};

export const verifyLoginOTP = async ({ email, otp }) => {
    const user = await userModel.findOne({ email });
    const isValid = await comparePassword(otp, user.otpCode);
    if (!isValid) throw new Error("Invalid OTP");

    user.otpCode = undefined;
    await user.save();
    return { token: generateToken({ id: user._id }) };
};

