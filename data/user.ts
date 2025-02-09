import { PrismaClient } from '@prisma/client';


const prisma = new PrismaClient();
export default async function getUserByEmail(email: string) {
    try {
        const user = await prisma.user.findUnique({
            where: {
                email,
            },
        });
        // console.log(user?.name)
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
        // console.log(user)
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