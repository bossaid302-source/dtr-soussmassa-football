import { PrismaClient, RoleName } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // إنشاء الأدوار الأساسية
  const roles = Object.values(RoleName);
  for (const name of roles) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // إنشاء إقليمين تجريبيين ومستخدم رئيس اللجنة التقنية الافتراضي
  const region = await prisma.region.upsert({
    where: { id: 1 },
    update: {},
    create: { name: 'أكادير إدا وتنان' },
  });

  const region2 = await prisma.region.upsert({
    where: { id: 2 },
    update: {},
    create: { name: 'تارودانت' },
  });

  const presidentRole = await prisma.role.findUnique({
    where: { name: RoleName.PRESIDENT_TECHNIQUE },
  });

  const coordinatorRole = await prisma.role.findUnique({
    where: { name: RoleName.COORDINATEUR_REGIONAL },
  });

  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@dtr-soussmassa.ma' },
  });

  if (!existingAdmin && presidentRole) {
    const passwordHash = await bcrypt.hash('ChangeMe123!', 10);
    await prisma.user.create({
      data: {
        fullName: 'رئيس اللجنة التقنية',
        email: 'admin@dtr-soussmassa.ma',
        passwordHash,
        roleId: presidentRole.id,
        regionId: region.id,
        preferredLanguage: 'ar',
      },
    });
  }

  const existingCoordinator = await prisma.user.findUnique({
    where: { email: 'coordinateur@dtr-soussmassa.ma' },
  });

  if (!existingCoordinator && coordinatorRole) {
    const passwordHash = await bcrypt.hash('ChangeMe123!', 10);
    await prisma.user.create({
      data: {
        fullName: 'منسق إقليم أكادير',
        email: 'coordinateur@dtr-soussmassa.ma',
        passwordHash,
        roleId: coordinatorRole.id,
        regionId: region.id,
        preferredLanguage: 'ar',
      },
    });
  }

  // نادي تجريبي داخل الإقليم الأول (لاختبار RBAC الخاص بالمنسق الإقليمي)
  await prisma.club.upsert({
    where: { id: 1 },
    update: {},
    create: { name: 'شباب أكادير', regionId: region.id },
  });

  // نادٍ داخل الإقليم الثاني للتأكد من أن المنسق لا يستطيع الوصول إليه
  await prisma.club.upsert({
    where: { id: 2 },
    update: {},
    create: { name: 'اتحاد تارودانت', regionId: region2.id },
  });

  // مستخدم مدرّب تجريبي مرتبط بالنادي الأول (لاختبار TeamScopeGuard)
  const coachRole = await prisma.role.findUnique({ where: { name: RoleName.ENTRAINEUR } });
  const existingCoach = await prisma.user.findUnique({
    where: { email: 'entraineur@dtr-soussmassa.ma' },
  });
  if (!existingCoach && coachRole) {
    const passwordHash = await bcrypt.hash('ChangeMe123!', 10);
    await prisma.user.create({
      data: {
        fullName: 'مدرب النادي الأول',
        email: 'entraineur@dtr-soussmassa.ma',
        passwordHash,
        roleId: coachRole.id,
        regionId: region.id,
        clubId: 1,
        preferredLanguage: 'ar',
      },
    });
  }

  // eslint-disable-next-line no-console
  console.log('Seed terminé.');
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
