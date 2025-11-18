import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto, RegisterDto, UserResponseDto } from './dto/auth.dto';
import argon from 'argon2'
import { UserService } from '../user/user.service';
import { removeFields } from 'src/utils/object.utils';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { UserRole } from 'generated/prisma';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
     private userService:UserService , 
     private jwtService:JwtService , 
    ){}
  async register(registerDto: RegisterDto):Promise<UserResponseDto> {
    // hash password
    const hashPassword = await this.hashPassword(registerDto.password)
    const createUser = await this.userService.create({...registerDto,password:hashPassword})
    // save user in db
    const userWithoutPassword = removeFields(createUser ,['password'])
    // geneate jwt token
     const JwtToken = this.generateJwtToken(createUser.id ,createUser.role)
    // return user date + token
    return {
      token:JwtToken ,
      user:this.userService.mapUserWithoutPasswordAndCastInt(createUser)}
  }
  async login(loginDto: LoginDto): Promise<UserResponseDto> {
    //find user by email
    const findUser = await this.userService.findByEmail(loginDto.email)
    // verify password
    const isPasswordValid = await this.verifyPassword(loginDto.password , findUser.password)
    // generate token 
    if(!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentail")
    }
    const JwtToken = this.generateJwtToken(findUser.id ,findUser.role)
    // return date
    return {
      token:JwtToken ,
       user:this.userService.mapUserWithoutPasswordAndCastInt(findUser)
      }
  }
  validate(user:UserResponseDto['user']):UserResponseDto {
    const token = this.generateJwtToken(BigInt(user.id) , user.role)
    return {user , token}
  }

 private hashPassword(password:string) {
   return argon.hash(password)
 }
 private verifyPassword(password:string , hashPassword:string) {
   return argon.verify(hashPassword , password)
 }
 private generateJwtToken(userId:bigint , role:UserRole) {
   return this.jwtService.sign(
    {sub:String(userId) , role} , 
    {expiresIn:'30d'})
 }
}