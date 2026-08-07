import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const campuses = ['HN', 'DN', 'CT'];

  // 1. Create admin accounts for HN, DN, CT
  for (const campus of campuses) {
    const email = `admin${campus.toLowerCase()}@greenwich.edu.vn`;
    const fullName = `Admin ${campus}`;
    const password = await bcrypt.hash('123456', 10);

    const existingAdmin = await prisma.user.findUnique({ where: { email } });
    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          email,
          password,
          fullName,
          role: 'admin',
          campus,
          status: 'active',
          jobTitle: 'Admin'
        }
      });
      console.log(`Created admin for ${campus}: ${email}`);
    } else {
      console.log(`Admin for ${campus} already exists.`);
    }
  }

  // 2. Create missing SystemSettings for HN, DN, CT
  const hcmSettings = await prisma.systemSettings.findFirst({
    where: { campus: 'HCM' }
  });

  if (hcmSettings) {
    for (const campus of campuses) {
      const existingSettings = await prisma.systemSettings.findUnique({
        where: { campus }
      });

      if (!existingSettings) {
        // Clone HCM settings but change campus
        const { id, createdAt, updatedAt, campus: oldCampus, ...rest } = hcmSettings;
        await prisma.systemSettings.create({
          data: {
            ...rest,
            campus
          }
        });
        console.log(`Created SystemSettings for ${campus}`);
      } else {
        console.log(`SystemSettings for ${campus} already exists.`);
      }
    }
  } else {
      console.log("Warning: HCM settings not found! Cannot clone settings.");
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
