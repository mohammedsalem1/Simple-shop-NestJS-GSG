import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Req, ParseIntPipe, Query } from '@nestjs/common';
import { ProductService } from './product.service';
import type { CreateProductDto, ProductQuery, ResponseProductDto, UpdateProductDto } from './types/product.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipes';
import {  productQuerySchema, productValidationSchema } from './utils/product.validation.schema';
import { Roles } from 'src/decorators/roles.decorator';
import { request } from 'http';

@Roles(['MERCHANT'])
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post('create')
  @UseInterceptors(FileInterceptor('file'))
  create(
    @Req() request:Express.Request ,
    @Body(
       new ZodValidationPipe(productValidationSchema)) createProductDto: CreateProductDto , 
    @UploadedFile() 
       file?: Express.Multer.File ,
  ):Promise<ResponseProductDto>
 {
    console.log(file)
    const userId = +request.user.id
    return this.productService.create(createProductDto , userId , file)
  }
  @Roles(['MERCHANT' , 'CUSTOMER'])
  @Get('findAll')
  findAll(
      @Query(new ZodValidationPipe(productQuerySchema)) query:ProductQuery
  ) {
     return this.productService.findAll(query);
  }
  @Roles(['MERCHANT' , 'CUSTOMER'])
  @Get(':id')
  findOne(
     @Param('id' ,ParseIntPipe) id :number
  ) {
     return this.productService.findOne(id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  update(
     @Req() request: Express.Request,
     @Param('id' , ParseIntPipe) id: number, 
     @Body(new ZodValidationPipe(productValidationSchema)) 
       updateProductDto: UpdateProductDto , 
     @UploadedFile() 
       file?: Express.Multer.File,
    ):Promise<ResponseProductDto> {
      console.log(file)
      const userId = +request.user.id
      return this.productService.update(id , updateProductDto , userId , file)
  }

  @Delete(':id')
  remove(
     @Param('id') id: number ,
     @Req() request:Express.Request) {
    return this.productService.remove(id , request.user);
  }
}
