import { userValidationSchema } from "src/modules/user/utils/user.validation.schema";
import { omit } from "zod/mini";

export const registerValidationSchema = userValidationSchema
export const loginValidationSchema  = userValidationSchema.pick({
    email:true , 
    password:true
})