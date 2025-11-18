import { RegisterDto } from "src/modules/auth/dto/auth.dto";
import z, { ZodType } from "zod";
import { pick } from "zod/mini";

export const userValidationSchema = z.object({
   name : z.string().min(2).max(100) , 
   email: z.string().toLowerCase(),
   password:z.string().min(8),
   role:z.enum(['CUSTOMER' , 'MERCHANT' , 'ADMIN'])

})satisfies ZodType<RegisterDto>

export const updateUserSchema = userValidationSchema.pick({
   name:true , 
   email:true
}).partial()

