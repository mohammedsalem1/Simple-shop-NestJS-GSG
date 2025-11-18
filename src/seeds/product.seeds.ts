import { faker } from "@faker-js/faker"
import { Product } from "generated/prisma"
import { max, min } from "rxjs"

export const generateProductSeeds = (merchantId: bigint) => {
    const seedProducts:Omit<Product , 'id' | 'price'> & {price:number}   = {
        name: faker.person.fullName(), 
        description: faker.commerce.productDescription(),
        isDeleted:false,
        price :faker.number.int({min:100 , max:10000}) , 
        merchantId
    }
    return seedProducts
}