import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService], // ✅ هذا يسمح بمشاركة الخدمة

})
export class UserModule {}
