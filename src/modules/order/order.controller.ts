import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query } from '@nestjs/common';
import { OrderService } from './order.service';
import { Roles } from 'src/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipes';
import { createOrderDTOValidationSchema, createOrderReturnDtoValidationSchema } from './utils/order.validation.schema';
import type { CreateOrderDto , CreateOrderReturnDto, OrderOverviewResponseDto, OrderResponseDto, UpdateOrderDto, UpdateReturnStatusDto, UpdateStatusOrder } from './types/order.dto';
import { request } from 'http';
import { paginationSchema } from 'src/utils/api.utils';
import type{ PaginationQueryType, PaginationResult } from 'src/types/utils.types';

@Roles(['CUSTOMER'])
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(
    @Body(new ZodValidationPipe(
      createOrderDTOValidationSchema)) createOrderDto:CreateOrderDto , 
    @Req() request:Express.Request
    ):Promise<OrderResponseDto> {
    
    return this.orderService.create(createOrderDto , BigInt(request.user.id));
  }

  @Get()
  findAll(
    @Query(new ZodValidationPipe(paginationSchema)) query:PaginationQueryType , 
    @Req() request:Express.Request
  ): Promise<PaginationResult<OrderOverviewResponseDto>> {
    return this.orderService.findAll(BigInt(request.user.id) ,  query);
  }

  @Get(':id')
  findOne(
    @Param('id') id: bigint , 
     @Req() request: Express.Request
  ) {
    return this.orderService.findOne(id , BigInt(request.user.id));
  }
  @Roles(['ADMIN'])
  @Patch(':orderId/status')
  update(
    @Param('orderId') orderId: string,
    @Req() request:Express.Request , 
    @Body() updateStatus: UpdateStatusOrder
) {
    return this.orderService.updateStatusOrder(
      BigInt(orderId),
      BigInt(request.user.id),
      updateStatus.status);
  }
    @Roles(['ADMIN'])
    @Patch(':orderId/returns/:returnId/status')
    updateReturnStatus(
     @Param('orderId') orderId: string,
     @Param('returnId') returnId: string,
     @Req() request:Express.Request , 
     @Body() updateStatus: UpdateReturnStatusDto
    ) {
       return this.orderService.updateReturnStatus(
        BigInt(orderId),
        BigInt(returnId),
        BigInt(request.user.id),
        updateStatus.status);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.orderService.remove(+id);
  }
  @Post('return')
  createReturn(
    @Req() request:Express.Request , 
    @Body(new ZodValidationPipe(createOrderReturnDtoValidationSchema))
    createOrderReturnDto:CreateOrderReturnDto
  ){
     return this.orderService.createReturn(BigInt(request.user.id) , createOrderReturnDto)
  }

  
}
