import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';
type PublicUser = Omit<User, 'password'>;
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(fullName: string, email: string, password: string): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    findAll(): Promise<PublicUser[]>;
    validatePassword(password: string, hashedPassword: string): Promise<boolean>;
}
export {};
