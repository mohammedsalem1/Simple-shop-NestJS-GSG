import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { UserService } from './user.service';
import type{ PaginationQueryType } from 'src/types/utils.types';
import { required } from 'zod/mini';
import type { UpdateUserDto } from './dto/user.dto';
import { ZodValidationPipe } from 'src/pipes/zod-validation.pipes';
import { updateUserSchema } from './utils/user.validation.schema';
import { paginationSchema } from 'src/utils/api.utils';


@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

 
  @Get('findAll')
  findAll(
    @Query(new ZodValidationPipe(paginationSchema))
      query: PaginationQueryType) {
    return this.userService.findAll(query);
  }
  @Get(':id')
  findOne(@Param('id') id:bigint) {
    return this.userService.findOne(id)
  }
  @Patch(':id')
  update(@Param('id') id:bigint , @Body(new ZodValidationPipe(updateUserSchema)) updateUser:UpdateUserDto) {
    return this.userService.update(id , updateUser)
  }
   @Delete(':id')
   delete(@Param('id') id:bigint) {
    return this.userService.remove(id)
   }

}
