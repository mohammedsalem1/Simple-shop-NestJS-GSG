import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipes';
import type { PaginationQueryType, PaginationResult } from 'src/types/utils.types';
import { paginationSchema } from 'src/utils/api.utils';
import { request } from 'http';
import { UserTransaction } from 'generated/prisma';


@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  // @Post()
  // create(@Body()) {
  //   return this.transactionService.create();
  // }

  @Get()
  findAll(
    @Query(new ZodValidationPipe(paginationSchema)) query:PaginationQueryType,
    @Req() request: Express.Request
  ):Promise<PaginationResult<UserTransaction>> {
    return this.transactionService.findAll(BigInt(request.user.id) , query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.transactionService.findOne(+id);
  }
}
