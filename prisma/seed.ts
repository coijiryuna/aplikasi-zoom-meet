import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  // Create Admin
  await prisma.user.upsert({
    where: { email: "admin@office.com" },
    update: {},
    create: {
      email: "admin@office.com",
      name: "Admin Office",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  // Create Sample User
  await prisma.user.upsert({
    where: { email: "user@office.com" },
    update: {},
    create: {
      email: "user@office.com",
      name: "Standard User",
      password: userPassword,
      role: "USER",
    },
  });

  console.log("Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
