import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nameUk: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nameEn: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  brand?: string;

  @IsNumber()
  @Min(0)
  calories: number;

  @IsNumber()
  @Min(0)
  proteins: number;

  @IsNumber()
  @Min(0)
  fats: number;

  @IsNumber()
  @Min(0)
  carbs: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  fiber?: number;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  source?: string;

  @IsInt()
  @IsOptional()
  usdaFoodId?: number;
}
