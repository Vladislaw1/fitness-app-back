import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { UsdaModule } from '../usda/usda.module';

@Module({
  imports: [PrismaModule, UsdaModule],
  providers: [ProductsService],
  controllers: [ProductsController],
})
export class ProductsModule {}
