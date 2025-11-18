import { BadGatewayException, BadRequestException, Injectable } from '@nestjs/common';
import { CreateOrderDto , CreateOrderReturnDto, OrderOverviewResponseDto, UpdateOrderDto, UpdateStatusOrder} from './types/order.dto';
import { OrderStatus, Prisma, Product, ReturnStatus } from 'generated/prisma';
import { DatabaseService } from '../database/database.service';
import { MoneyUtil } from 'src/utils/mony.utils';
import { Decimal } from 'generated/prisma/runtime/library';
import { PaginationQueryType, PaginationResult } from 'src/types/utils.types';
import { removeFields } from 'src/utils/object.utils';

@Injectable()
export class OrderService {
  constructor(private prismaService:DatabaseService){}
  async create(createOrderDto: CreateOrderDto , userId:number|bigint) {
     // get all products
     const productIds = createOrderDto.map((item) => item.productId)
     const products = await this.prismaService.product.findMany({
      where:{id:{in:productIds}}
     })
     if (productIds.length !== products.length) {
       throw new BadGatewayException('One or more products is valid.')
     }
     const createdOrderProduct = this.mapProductsDtoToOrderProduct(createOrderDto , products)
     // total price
     const totalOrderPrice = MoneyUtil.calculateTotalAmount(
        products.map((product) =>  ({
           price: product.price , 
           quantity: createOrderDto.find((item) => BigInt(item.productId) === product.id)!.qty
        }))
       )
     const createdData = this.prismaService.order.create({
       data:{
         orderProducts:{
            createMany:{data:createdOrderProduct}
       } , 
       transactions: {
        create:{amount : totalOrderPrice, type : 'DEBIT', userId} , 
      },
      orderStatus : 'PENDING' ,
      userId
      } , 
      include:{
        orderProducts :{include:{product:true}} , 
        transactions:true , 
        orderReturns:{include:{returnedItems:{include:{product: true}}}} 
       }
     }) 
     return createdData;
  }

   findAll(userId:bigint , query:PaginationQueryType):
   Promise<PaginationResult<OrderOverviewResponseDto>> {
     return  this.prismaService.$transaction(async (prisma) => {
        const pagination = this.prismaService.handleQueryPagination(query)
        const orders = await prisma.order.findMany({
          ...removeFields(pagination , ['page']) , 
          where:{
            userId
          },include: {
            orderProducts:true ,
            orderReturns:true ,
            transactions:true
          }
        })
        const count = await prisma.order.count()
        return {
          data:orders , 
          ...this.prismaService.formatePaginationResult({
               page:pagination.page , 
               limit:pagination.take , 
               count
           })
        }
      })
    }

 async findOne(orderId:bigint , userId:bigint) {
    return await this.prismaService.order.findMany({
      where:{
        userId , 
        id:orderId
      } , 
      include:{
        orderProducts:{include:{product:true}} , 
        transactions:true , 
        orderReturns:{include:{returnedItems:{include:{product:true}}}}     
      }
    });
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
  private mapProductsDtoToOrderProduct(
     createOrderDto:CreateOrderDto , 
     products:Product[]
  ): Prisma.OrderProductCreateManyOrderInput[]{
     return createOrderDto.map((item) => {
      const product = products.find((p) =>  BigInt(p.id) === BigInt(item.productId)  
      )!
      return {
        productId: product?.id , 
        pricePerItem: product?.price ,
        totalQuantity: item.qty
      }
     })
  }
   async createReturn(userId:bigint , createOrderReturnDto:CreateOrderReturnDto) {
     const returnedOrderIds = createOrderReturnDto.item.map((product) => product.productId)
     await this.prismaService.$transaction(async (prismaTx) => {
       await prismaTx.order.findUniqueOrThrow({
        where:{
          userId , 
          id:createOrderReturnDto.orderId
        }
       })
       const products = await prismaTx.orderProduct.findMany({
            where:{
              orderId:createOrderReturnDto.orderId , 
              productId:{in:returnedOrderIds}
            }
          })
          if (returnedOrderIds.length !== products.length) {
             throw new BadRequestException("One or more product valid")
          }
         await prismaTx.orderReturn.create({
             data:{
              orderId:BigInt(createOrderReturnDto.orderId),
              returnedItems:{createMany:{
                data:createOrderReturnDto.item,
              }},
             }
          })
          for(const item of createOrderReturnDto.item) {
            await prismaTx.orderProduct.update({
              where:{
                orderId_productId :{
                  orderId : createOrderReturnDto.orderId , 
                  productId:item.productId
                } 
              },
              data:{
                totalQuantity:{increment:-item.quantity}
              }
            })
          }
      })
      return this.findOne(BigInt(createOrderReturnDto.orderId) , userId)
   }
   async updateStatusOrder(orderId:bigint , userId:bigint , updateStatus:string) {
    return await this.prismaService.order.update({
      where: {
        userId , 
        id:orderId
      } , 
      data:{
        orderStatus:updateStatus as OrderStatus
      }
    })
   }

   updateReturnStatus(orderId:bigint , returnId:bigint , userId:bigint , updateStatus:string){
    return this.prismaService.$transaction(async (prismaTx) => {
       await prismaTx.order.findUniqueOrThrow({
        where:{
          id:orderId,
          userId
        }
       })
       const updatedReturn = await prismaTx.orderReturn.update({
        where:{
          id:returnId , 
          orderId:orderId
        } , 
        data:{
          status: updateStatus as ReturnStatus
        } , include:{
          returnedItems:{include:{product:true}} ,
          transaction:true
        }
       })
        const totalAmount = MoneyUtil.calculateTotalAmount(
           updatedReturn.returnedItems.map((item) =>  ({
             price:  item.product.price , 
             quantity: item.quantity
           }))
        )
        if (updateStatus === ReturnStatus.REFUND) {
          await prismaTx.userTransaction.create({
           data: {
             orderReturnId: returnId,
            userId:userId,
             orderId , 
             amount:totalAmount ?? 0,
             type:'DEBIT' , 
             paymentMethod:'CASH',
        },
      });
    }

    return updatedReturn;
  });
 }
}
