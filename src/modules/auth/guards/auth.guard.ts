import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import type { Request } from 'express';
import { JwtService } from '@nestjs/jwt';
import { JwtTokenPayload } from '../types/auth.type';
import { DatabaseService } from 'src/modules/database/database.service';
import { Reflector } from '@nestjs/core';
import { IsPublic } from 'src/decorators/public.decorator';
import { removeFields } from 'src/utils/object.utils';
import { bigint } from 'zod';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
     private jwtService:JwtService , 
     private prismaService:DatabaseService,
     private reflector: Reflector
  ){}
  async canActivate(
    context: ExecutionContext,
  ) {
      // http 
      const isPublic  = this.reflector.getAllAndOverride(IsPublic , [
        context.getHandler() , 
        context.getClass()
      ])
      if (isPublic) {
        return true
      }
       const request = context.switchToHttp().getRequest<Request>()
       // autherization header
       const authHeader = request.headers.authorization
       //validate jwt
       const jwt = authHeader?.split(' ')[1]
       if (!jwt) {
          throw new UnauthorizedException()
       }
       try {
          const payload =  this.jwtService.verify<JwtTokenPayload>(jwt)
          // req.user = user from db
          const user = await this.prismaService.user.findUniqueOrThrow({
               where:{id : BigInt(payload.sub)}              
       })
       request.user = {
        ...removeFields(user , ['password']) , id:String(user.id)}
       } catch (error) {
         throw new UnauthorizedException()
       }
       
    return true;
  }
}
