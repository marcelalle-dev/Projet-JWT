import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { User } from '@prisma/client';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(email: string, password: string): Promise<User | null>;
    login(user: User): Promise<{
        accessToken: string;
        user: {
            id: string;
            fullName: string;
            email: string;
            role: string;
        };
    }>;
    register(fullName: string, email: string, password: string): Promise<any>;
}
