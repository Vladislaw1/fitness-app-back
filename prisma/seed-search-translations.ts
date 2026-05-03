import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const translations = [
  ['банан', 'banana'],
  ['яблуко', 'apple'],
  ['груша', 'pear'],
  ['апельсин', 'orange'],
  ['мандарин', 'mandarin'],
  ['лимон', 'lemon'],
  ['ківі', 'kiwi'],
  ['виноград', 'grapes'],
  ['полуниця', 'strawberry'],
  ['малина', 'raspberry'],
  ['чорниця', 'blueberry'],

  ['курка', 'chicken'],
  ['куряче філе', 'chicken breast'],
  ['куряча грудка', 'chicken breast'],
  ['куряче стегно', 'chicken thigh'],
  ['індичка', 'turkey'],
  ['яловичина', 'beef'],
  ['свинина', 'pork'],
  ['фарш', 'minced meat'],
  ['печінка', 'liver'],

  ['яйце', 'egg'],
  ['яйця', 'eggs'],
  ['молоко', 'milk'],
  ['кефір', 'kefir'],
  ['йогурт', 'yogurt'],
  ['сир', 'cheese'],
  ['творог', 'cottage cheese'],
  ['сметана', 'sour cream'],
  ['вершки', 'cream'],
  ['масло', 'butter'],

  ['рис', 'rice'],
  ['гречка', 'buckwheat'],
  ['вівсянка', 'oatmeal'],
  ['макарони', 'pasta'],
  ['картопля', 'potato'],
  ['хліб', 'bread'],
  ['лаваш', 'lavash'],
  ['булгур', 'bulgur'],
  ['кус-кус', 'couscous'],

  ['помідор', 'tomato'],
  ['огірок', 'cucumber'],
  ['капуста', 'cabbage'],
  ['морква', 'carrot'],
  ['буряк', 'beetroot'],
  ['цибуля', 'onion'],
  ['часник', 'garlic'],
  ['перець', 'bell pepper'],
  ['броколі', 'broccoli'],

  ['олія', 'oil'],
  ['оливкова олія', 'olive oil'],
  ['соняшникова олія', 'sunflower oil'],
  ['горіхи', 'nuts'],
  ['арахіс', 'peanuts'],
  ['мигдаль', 'almonds'],
  ['насіння', 'seeds'],
];

async function main() {
  for (const [sourceText, targetText] of translations) {
    await prisma.searchTranslation.upsert({
      where: {
        sourceText_sourceLang_targetLang: {
          sourceText,
          sourceLang: 'uk',
          targetLang: 'en',
        },
      },
      update: {
        targetText,
      },
      create: {
        sourceText,
        targetText,
        sourceLang: 'uk',
        targetLang: 'en',
      },
    });
  }

  console.log(`Seeded ${translations.length} translations`);
}

main()
  .catch((error: unknown) => {
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(error);
    }

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
