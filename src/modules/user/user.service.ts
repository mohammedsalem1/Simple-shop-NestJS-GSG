import { Injectable } from '@nestjs/common';

import { RegisterDto } from '../auth/dto/auth.dto';
import { Prisma, User } from 'generated/prisma';
import { removeFields } from 'src/utils/object.utils';
import { PaginationQueryType, PaginationResult } from 'src/types/utils.types';
import { omit } from 'zod/mini';
import { UpdateUserDto } from './dto/user.dto';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class UserService {
  constructor(private prismaService:DatabaseService){}
 
  findAll(query:PaginationQueryType):
  Promise<PaginationResult<Omit<User , 'password'>>> {
    return this.prismaService.$transaction(async (prisma) => {
       const pagination = this.prismaService.handleQueryPagination(query)
       const users = await prisma.user.findMany({
        ...removeFields(pagination , ['page']) ,
        omit: {
          password:true
        }
       })
        const count = await prisma.user.count()
        return {
            data:users , 
            ...this.prismaService.formatePaginationResult({
              page:pagination.page , 
              limit:pagination.take , 
              count: count , 
            })
        }
      })
    }
  
  create(registerDto: RegisterDto) {
    return this.prismaService.user.create({data:registerDto})
  }

  findByEmail(email:string) {
    return this.prismaService.user.findUniqueOrThrow({where:{email}})
  }

   async findOne(id: bigint) {
    return await this.prismaService.user.findUniqueOrThrow({
      where:{id},
      omit: { password:true}
    });
  }


  update(id: bigint, updateUserDto:UpdateUserDto) {
    return this.prismaService.user.update({
      where:{id} , 
      data:updateUserDto , 
      omit:{password:true}
    });
  }

  remove(id: bigint) {
    return this.prismaService.user.update({
      where:{id} , 
      data:{isDeleted:true}
    })
    // return {message:Boolean(deleteUser) , data:deleteUser}
  }
  mapUserWithoutPasswordAndCastInt(user:User) {
    const userWithoutPassword = removeFields(user , ['password'])
    return {
      ...userWithoutPassword , 
      id: String(userWithoutPassword.id)
    }
  }
}
