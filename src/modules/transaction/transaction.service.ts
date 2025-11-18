import { Injectable } from '@nestjs/common';
import { PaginationQueryType, PaginationResult } from 'src/types/utils.types';
import { UserTransaction } from 'generated/prisma';
import { DatabaseService } from '../database/database.service';
import { removeFields } from 'src/utils/object.utils';

@Injectable()
export class TransactionService {
  constructor(
    private prismaService:DatabaseService
  ){}
  // create(createTransactionDto: CreateTransactionDto) {
  //   return 'This action adds a new transaction';
  // }

   findAll(userId:bigint , query:PaginationQueryType):Promise<PaginationResult<UserTransaction>> {
     return this.prismaService.$transaction(async (prisma) => {
      const pagination = this.prismaService.handleQueryPagination(query)
      const userTransactions = await prisma.userTransaction.findMany({
        ...removeFields(pagination , ['page']) , 
        where:{ userId } , 
        orderBy: { createdAt: "desc" },

      })
      const count = await prisma.userTransaction.count()
      return {
        data:userTransactions , 
        ...this.prismaService.formatePaginationResult({
          page:pagination.page , 
          limit:pagination.take , 
          count})
        }
      
    })
  }

  findOne(id: number) {
    return `This action returns a #${id} transaction`;
  }



  remove(id: number) {
    return `This action removes a #${id} transaction`;
  }
}
