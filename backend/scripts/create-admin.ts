
import 'dotenv/config';

import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../src/prisma/prisma.service.js';

async function askSecret(label: string): Promise<string> {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    throw new Error('Ce script doit être exécuté dans un terminal interactif.');
  }

  stdout.write(label);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  return new Promise((resolve, reject) => {
    let value = '';

    const cleanup = () => {
      stdin.removeListener('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\u0003') {
          cleanup();
          reject(new Error('Opération annulée.'));
          return;
        }

        if (char === '\r' || char === '\n') {
          cleanup();
          resolve(value);
          return;
        }

        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
          continue;
        }

        if (char >= ' ') {
          value += char;
        }
      }
    };

    stdin.on('data', onData);
  });
}

async function main() {
  const prisma = new PrismaService();
  const rl = createInterface({ input: stdin, output: stdout });

  try {
    await prisma.$connect();

    const existingUsers = await prisma.user.count();

    if (existingUsers > 0) {
      throw new Error(
        'La base contient déjà des utilisateurs. Initialisation refusée.',
      );
    }

    const firstName = (await rl.question('Prénom : ')).trim();
    const lastName = (await rl.question('Nom : ')).trim();
    const email = (await rl.question('Adresse e-mail : '))
      .trim()
      .toLowerCase();

    if (!firstName || !lastName) {
      throw new Error('Le prénom et le nom sont obligatoires.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Adresse e-mail invalide.');
    }

    rl.close();

    const password = await askSecret('Mot de passe (12 caractères minimum) : ');
    const confirmation = await askSecret('Confirmer le mot de passe : ');

    if (password.length < 12) {
      throw new Error('Le mot de passe doit contenir au moins 12 caractères.');
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new Error('Le mot de passe dépasse la limite de 72 octets de bcrypt.');
    }

    if (password !== confirmation) {
      throw new Error('Les mots de passe ne correspondent pas.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
    });

    console.log('\nPremier administrateur créé avec succès.');
    console.log(admin);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    'Échec de la création :',
    error instanceof Error ? error.message : 'Erreur inconnue.',
  );
  process.exitCode = 1;
});
