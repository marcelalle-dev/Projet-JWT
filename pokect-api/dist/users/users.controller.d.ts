import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(): Promise<{
        id: string;
        fullName: string;
        email: string;
        role: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
}
