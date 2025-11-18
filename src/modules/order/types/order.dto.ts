import { OrderStatus, Prisma, ReturnStatus } from "generated/prisma"

export type CreateOrderDto = {productId:number , qty:number}[]
export type UpdateOrderDto = Partial<CreateOrderDto>
export type UpdateStatusOrder = {status:OrderStatus}
export type UpdateReturnStatusDto = {status: ReturnStatus}
export type OrderResponseDto = Prisma.OrderGetPayload<{
    include:{
        orderProducts:{include:{product:true}} , 
        orderReturns:{
            include:{returnedItems: {include:{product:true}}}
        } , 
        transactions:true
    }
    
}>
export type OrderOverviewResponseDto = Prisma.OrderGetPayload<{
    include:{
        orderProducts:true, 
        orderReturns :true,
        transactions :true
    } 
}>

export type CreateOrderReturnDto = {
    orderId:number ,
    item : {productId:number , quantity: number}[]
}
// const createExample:CreateOrderDto = [
//  {productId:1 , qty:1} , 
//  {productId:2 , qty:2} , 
//  {productId:3 , qty:3} , 
//  {productId:4 , qty:4} , 
//  {productId:5 , qty:5} , 
// ]
// console.log(JSON.stringify(createExample))
