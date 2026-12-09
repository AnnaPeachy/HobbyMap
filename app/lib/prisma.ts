
import { PrismaClient } from "@prisma/client";

// Добавляем типизированное поле prisma в глобальный объект
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Используем уже созданный экземпляр или создаём новый
export const prisma = globalForPrisma.prisma ?? new PrismaClient();

// В режиме разработки сохраняем клиент глобально,
// чтобы Next.js не создавал множество подключений при перезагрузках
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
