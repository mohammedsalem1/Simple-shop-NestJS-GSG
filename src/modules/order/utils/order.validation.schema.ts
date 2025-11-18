import z, { ZodType } from "zod";
import { CreateOrderDto, CreateOrderReturnDto } from "../types/order.dto";

export const createOrderDTOValidationSchema = z.array(z.object({
    productId:z.number() , 
    qty:z.number().min(0)
})) satisfies ZodType<CreateOrderDto>

export const createOrderReturnDtoValidationSchema = z.object({
    orderId: z.number() , 
    item:z.array(
      z.object({
        productId: z.number() , 
        quantity : z.number()
      }))
}
) satisfies ZodType<CreateOrderReturnDto>