import { db } from '@/lib/db';


export default async function getUserByEmail(email: string) {
    try {
        const user = await db.user.findUnique({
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
        const user = await db.user.findUnique({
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
        const user = await db.user.findMany()

        return user;
    }  catch(error) {
        console.error(`Error fetching user`, error);
        return null
    }
}
export async function getUserForEmail() {
    try{
        const users = await db.user.findMany({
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

