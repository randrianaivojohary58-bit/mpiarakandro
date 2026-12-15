
import 'dotenv/config';

import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL est introuvable.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const shifts = [
  {
    code: 'T1',
    name: 'Tranche 1',
    startTime: '10:00',
    endTime: '12:00',
    durationMinutes: 120,
  },
  {
    code: 'T2',
    name: 'Tranche 2',
    startTime: '13:00',
    endTime: '15:00',
    durationMinutes: 120,
  },
  {
    code: 'T3',
    name: 'Tranche 3',
    startTime: '15:15',
    endTime: '17:00',
    durationMinutes: 105,
  },
  {
    code: 'T4',
    name: 'Tranche 4',
    startTime: '17:15',
    endTime: '19:00',
    durationMinutes: 105,
  },
];

async function main() {
  for (const shift of shifts) {
    await prisma.shift.upsert({
      where: { code: shift.code },
      update: shift,
      create: shift,
    });

    console.log(`Tranche ${shift.code} enregistrée.`);
  }

  console.log('Les quatre tranches horaires sont enregistrées.');
}

main()
  .catch((error) => {
    console.error('Erreur lors de l’enregistrement :', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
