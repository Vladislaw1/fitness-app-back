import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UsdaService } from '../usda/usda.service';
import { ImportUsdaProductDto } from './dto/import-usda-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usdaService: UsdaService,
  ) {}

  create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        ...dto,
        source: dto.source ?? 'manual',
      },
    });
  }

  findAll() {
    return this.prisma.product.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async search(query: string) {
    const q = query?.trim().toLowerCase();

    if (!q) {
      return {
        source: 'local',
        products: [],
      };
    }

    const local = await this.prisma.product.findMany({
      where: {
        OR: [
          {
            nameUk: {
              contains: q,
              mode: 'insensitive',
            },
          },
          {
            nameEn: {
              contains: q,
              mode: 'insensitive',
            },
          },
        ],
      },
      take: 20,
    });

    if (local.length > 0) {
      return {
        source: 'local',
        products: local,
      };
    }
    const translation = await this.prisma.searchTranslation.findUnique({
      where: {
        sourceText_sourceLang_targetLang: {
          sourceText: q,
          sourceLang: 'uk',
          targetLang: 'en',
        },
      },
    });

    const searchQuery = translation?.targetText ?? q;

    if (translation) {
      await this.prisma.searchTranslation.update({
        where: {
          sourceText_sourceLang_targetLang: {
            sourceText: q,
            sourceLang: 'uk',
            targetLang: 'en',
          },
        },
        data: {
          usageCount: {
            increment: 1,
          },
        },
      });
    }

    const usdaItems = await this.usdaService.searchFood(searchQuery);

    return {
      source: 'usda',
      query: q,
      searchQuery,
      items: usdaItems,
    };
  }

  async importFromUsda(dto: ImportUsdaProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: {
        usdaFoodId: dto.usdaFoodId,
      },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.product.create({
      data: {
        nameUk: dto.nameUk,
        nameEn: dto.nameEn,
        calories: dto.calories,
        proteins: dto.proteins,
        fats: dto.fats,
        carbs: dto.carbs,
        fiber: dto.fiber,
        usdaFoodId: dto.usdaFoodId,
        source: 'usda',
      },
    });
  }
}
