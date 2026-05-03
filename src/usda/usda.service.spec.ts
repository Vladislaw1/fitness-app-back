import { Test, TestingModule } from '@nestjs/testing';
import { UsdaService } from './usda.service';

describe('UsdaService', () => {
  let service: UsdaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsdaService],
    }).compile();

    service = module.get<UsdaService>(UsdaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
