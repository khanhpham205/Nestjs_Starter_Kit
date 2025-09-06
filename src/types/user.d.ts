export interface JwtPayload {
    _id: string;
    name: string;
    email: string;
    role: string;

    password?: string;
    googleId?: string;
    phone?: string;
    deletedAt?: Date;
    active?: Boolean;
    iat?: number; // issued at
    exp?: number; // expired at
}
