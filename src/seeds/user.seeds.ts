import { faker } from "@faker-js/faker"
import { User } from "generated/prisma"

export const generateUserSeeds = () => {
    const seedUsers:Omit<User , 'id' | 'createdAt'|'isDeleted'> = {
        email: faker.internet.email() ,
        name: faker.person.fullName(), 
        password: faker.internet.password() , 
        role:faker.helpers.arrayElement(['CUSTOMER' , 'MERCHANT']),
    }
    return seedUsers
}