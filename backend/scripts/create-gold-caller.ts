import 'dotenv/config';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../src/prisma/prisma.service.js';

async function main() {
  const prisma = new PrismaService();
  const rl = createInterface({ input: stdin, output: stdout });

  try {
    await prisma.$connect();

    const email = 'goldcaller@gmail.com';

    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      throw new Error('Cette adresse e-mail existe déjà.');
    }

    const teams = await prisma.team.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
      select: { id: true, name: true, code: true },
    });

    if (teams.length === 0) {
      throw new Error('Aucune équipe active trouvée.');
    }

    console.log('\nÉQUIPES DISPONIBLES :');
    teams.forEach((team, index) => {
      console.log(`${index + 1}. ${team.name} (${team.code})`);
    });

    const choice = Number(await rl.question('\nNuméro de l’Équipe 1 : '));
    const team = teams[choice - 1];

    if (!team || !/^\d+$/.test(String(choice))) {
      throw new Error('Sélection invalide.');
    }

    const password = await rl.question('\nMot de passe (12 caractères minimum) : ');
    const confirmation = await rl.question('Confirmer le mot de passe : ');

    if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
      throw new Error('Le mot de passe doit contenir entre 12 caractères et 72 octets.');
    }

    if (password !== confirmation) {
      throw new Error('Les mots de passe ne correspondent pas.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await prisma.$transaction(async (tx) => {
      const members = await tx.teamMembership.findMany({
        where: { teamId: team.id, endedAt: null },
        include: { user: { select: { role: true } } },
      });

      if (members.some((m) => m.user.role === 'GOLD_CALLER')) {
        throw new Error('Cette équipe possède déjà un Gold Caller.');
      }

      const user = await tx.user.create({
        data: {
          firstName: 'Dean',
          lastName: 'Wolphyung',
          email,
          passwordHash,
          role: 'GOLD_CALLER',
          status: 'ACTIVE',
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          status: true,
        },
      });

      const membership = await tx.teamMembership.create({
        data: {
          userId: user.id,
          teamId: team.id,
          isPrimary: true,
        },
      });

      return { user, team: team.name, membershipId: membership.id };
    });

    console.log('\nCOMPTE GOLD CALLER CRÉÉ AVEC SUCCÈS :');
    console.log(result);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('\nÉCHEC :', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
