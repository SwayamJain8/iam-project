import { Request, Response, NextFunction } from 'express';

export const requireRole = (role: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;
        const realmRoles = user?.realm_access?.roles || [];
        const resourceRoles = user?.resource_access?.['account']?.roles || []; // Adjust client ID as needed

        if (realmRoles.includes(role) || resourceRoles.includes(role)) {
            next();
        } else {
            res.status(403).json({ message: 'Insufficient permissions' });
        }
    };
};
