import { PrismaClient } from '@prisma/client';


const prisma = new PrismaClient();
export default async function getUserByEmail(email: string) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                email,
            },
        });
        return user;
    } catch {
        return null;
    }
}
export async function getUserById(id: string) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id,
            }
            
        });
        return user;
    } catch (error) {
        console.error(`Error fetching user with ID ${id}:`, error);
        return null;
    }
}
 
export async function getUser() {
    try{
        const user = await prisma.user.findMany()

        return user;
    }  catch(error) {
        console.error(`Error fetching user`, error);
        return null
    }
}
export async function getUserForEmail() {
    try{
        const users = await prisma.user.findMany({
            where: {
              role: "USER",
            },
            select: {
              email: true,
              name: true, // To personalize the email
            },
          });

        return users;
    }  catch(error) {
        console.error(`Error fetching users`, error);
        return null
    }
}

