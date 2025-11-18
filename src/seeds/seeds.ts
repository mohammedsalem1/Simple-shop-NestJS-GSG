import { faker } from "@faker-js/faker";
import { PrismaClient } from "generated/prisma";
import { generateUserSeeds } from "./user.seeds";
import { generateProductSeeds } from "./product.seeds";

const prisma = new PrismaClient()
async function main() {
    await prisma.user.deleteMany({})
    await prisma.product.deleteMany({})

    const userSeed = faker.helpers.multiple(generateUserSeeds , {count:15})
    await prisma.user.createMany({data:userSeed})

    const merchantUser = await prisma.user.findMany({where:{role:'MERCHANT'}})

    for(const merchant of merchantUser) {
        const productSeed = faker.helpers.multiple(
            ()=> generateProductSeeds(merchant.id) , {count:5})

        await prisma.product.createMany({data:productSeed})    
    }
    console.log("Database has been seeds success ")
    await prisma.$disconnect() 
}
main().catch(err => {
   console.log(err)
   prisma.$disconnect() 

})