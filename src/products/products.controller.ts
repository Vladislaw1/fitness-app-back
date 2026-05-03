import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ImportUsdaProductDto } from './dto/import-usda-product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Get('search')
  search(@Query('query') query: string) {
    return this.productsService.search(query);
  }

  @Post('import/usda')
  importFromUsda(@Body() dto: ImportUsdaProductDto) {
    return this.productsService.importFromUsda(dto);
  }
}
