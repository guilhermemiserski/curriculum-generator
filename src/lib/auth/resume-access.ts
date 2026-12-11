import { prisma } from "@/lib/prisma";

export async function findOwnedResume(id: string, userId: string) {
  return prisma.resume.findFirst({
    where: {
      id,
      userId,
    },
  });
}
