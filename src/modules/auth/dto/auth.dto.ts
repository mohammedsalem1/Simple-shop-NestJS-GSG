import { User } from 'generated/prisma';

export type RegisterDto     = Omit<User, 'id' | 'createdAt'| 'isDeleted'>;
export type LoginDto        = Pick<User, 'email' | 'password'>;
export type UserResponseDto = {
    token:string , 
    user :Omit<User , 'password' | 'id' > & {id:string}
}
