import { Injectable } from '@nestjs/common';
import { CreateProductDto, ProductQuery, ResponseProductDto, UpdateProductDto } from './types/product.dto';
import { DatabaseService } from '../database/database.service';
import { Prisma } from 'generated/prisma';
import { FileService } from '../file/file.service';
import { Multer } from 'multer';
import { SideEffectQueue } from 'src/utils/side-effects';
import { removeFields } from 'src/utils/object.utils';
import { PaginationResult } from 'src/types/utils.types';
import { tr } from '@faker-js/faker';


@Injectable()
export class ProductService {
  constructor(
    private prismaService: DatabaseService , 
    private fileService:FileService
  ) {}
  create(createProductDto:CreateProductDto, userId:number , file?:Express.Multer.File) {
      
      const payloadDate: Prisma.ProductUncheckedCreateInput = {
         ...createProductDto , 
         merchantId:userId
      }
      if (file) {
        payloadDate.Asset = {
          create: this.fileService.createFileAssetData(file , userId)
        }
      }
      return this.prismaService.product.create({
        data:payloadDate , 
        include:{ Asset:true }
      })
  }

  async findAll(productQuery:ProductQuery){
   const whereClause: Prisma.ProductWhereInput = productQuery.name
        ? { name: { contains: productQuery.name } }
        : {};
    const pagination = this.prismaService.handleQueryPagination(productQuery)
     const products =  await this.prismaService.product.findMany({
      ...removeFields(pagination , ['page'])  , 
      where:whereClause });
    const count = await this.prismaService.product.count({
      where:whereClause
    });
     return {
       data:products,
       ...this.prismaService.formatePaginationResult({
        page:pagination.page , 
        limit: pagination.take , 
        count
       }) 
     }
  }

  findOne(id: number) {
     return this.prismaService.product.findUniqueOrThrow({
      where:{id} , 
      include:{Asset:true}
     }) 
  }

  async update(id:number , updateProductDto:UpdateProductDto, userId:number , file?:Express.Multer.File) {
    // update fileId
    const sideEffectQueue = new SideEffectQueue()
    const updateProduct = await this.prismaService.$transaction(async (prismaTx) => {
        if (file) {
          await this.fileService.deleteProductAsset(prismaTx , userId , id , sideEffectQueue )
        }
        const payloadDate:Prisma.ProductUncheckedUpdateInput = {
          ...updateProductDto
        }
         if (file) {
           payloadDate.Asset = {
          create: this.fileService.createFileAssetData(file , userId)
        }
      }
      return prismaTx.product.update({
        where:{id} , 
        data:payloadDate , 
        include:{Asset:true}
      })
    })
    await sideEffectQueue.runAll()
    return updateProduct;
  }

  remove(id: number,  user:Express.Request['user']) {
    return this.prismaService.product.update({
      where:{id , merchantId:Number(user?.id)} , 
      data:{isDeleted:true}
    })
  }
}
