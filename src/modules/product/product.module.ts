import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { FileService } from '../file/file.service';
import { FileModule } from '../file/file.module';
import { DatabaseModule } from '@faker-js/faker';

@Module({
  imports:[FileModule],
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
