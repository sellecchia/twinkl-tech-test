import crypto from 'crypto';
import { Request, Response } from 'express';

import { UserModel } from '../types';
import { getDatabase, hashPassword, validateUserSignup } from '../utils';

export class UserController {
    static createUser = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { body } = req;

            const validationErrors = validateUserSignup(body);
            if (validationErrors.length > 0) {
                return res.status(400).json({
                    message: 'User data is invalid',
                    errors: validationErrors
                });
            }

            const db = await getDatabase();

            // Check if email already exists
            const existingUser = await db.get('SELECT ID FROM users WHERE email = ?', [body.email]);
            if (existingUser) {
                return res.status(409).json({
                    message: 'Email already exists',
                    error: 'A user with this email address already exists'
                });
            }

            // Hash the password
            const hashedPassword = await hashPassword(body.password);

            const newUser: UserModel = {
                ID: crypto.randomUUID(),
                fullName: body.fullName,
                email: body.email,
                password: hashedPassword,
                userType: body.userType,
                created: Date.now(),
                updated: Date.now()
            };

            await db.run(
                `INSERT INTO users (ID, fullName, email, password, userType, created, updated) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    newUser.ID,
                    newUser.fullName,
                    newUser.email,
                    newUser.password,
                    newUser.userType,
                    newUser.created,
                    newUser.updated
                ]
            );

            // Return user record excluding password
            const { password, ...userWithoutPassword } = newUser;
            return res.status(201).json(userWithoutPassword);
        } catch (error) {
            return res.status(500).json({
                message: 'Error creating user',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    };

    static getUser = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { userID } = req.params;

            if (!userID) {
                return res.status(400).json({
                    message: 'userID is required'
                });
            }

            const db = await getDatabase();

            const user: UserModel | undefined = await db.get('SELECT * FROM users WHERE ID = ?', [userID]);

            if (!user) {
                return res.status(404).json({
                    message: `User with ID ${userID} not found`
                });
            }

            // Return user record excluding password
            const { password, ...userWithoutPassword } = user;
            return res.status(200).json(userWithoutPassword);
        } catch (error) {
            return res.status(500).json({
                message: 'Error retrieving user',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    };
}
