import { RegisterDto } from "src/modules/auth/dto/auth.dto";
import z, { ZodType } from "zod";
import { pick } from "zod/mini";
import { CreateProductDto } from "../types/product.dto";
import { paginationSchema } from "src/utils/api.utils";

export const productValidationSchema = z.object({
   name : z.string().min(2).max(100) , 
   description: z.string().min(2).max(250),
   price:z.coerce.number().min(0),
})

export const updateUserSchema = productValidationSchema.pick({
   name:true , 
   description:true , 
   price:true
}).partial()

export const productQuerySchema = paginationSchema.extend({
   name:z.string()
})