import { Prisma, Product } from "generated/prisma";
import { PaginationQueryType } from "src/types/utils.types";

export type ProductQuery = PaginationQueryType & {name:string}
export type CreateProductDto = Pick<Product ,  'name' | 'price' | 'description'>

export type UpdateProductDto = Partial<CreateProductDto>

export type ResponseProductDto = Prisma.ProductGetPayload<{
    include: {
        Asset: true
    }}>