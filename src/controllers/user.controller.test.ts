import request from 'supertest';

import { app } from '../index';

describe('UserController', () => {
    describe('POST /users', () => {
        const validUserData = {
            fullName: 'Dude Duderson',
            email: 'dude.duderson@gmail.com',
            password: 'Password123',
            userType: 'student'
        };

        it('should create a user with valid data', async () => {
            const { body } = await request(app).post('/users').send(validUserData).expect(201);

            expect(body).toEqual(
                expect.objectContaining({
                    ID: expect.any(String),
                    fullName: validUserData.fullName,
                    email: validUserData.email,
                    userType: validUserData.userType,
                    created: expect.any(Number),
                    updated: expect.any(Number)
                })
            );

            // Password should not be in the response
            expect(body).not.toHaveProperty('password');
        });

        it('should return status 400 for user with missing fields', async () => {
            const invalidData = {};

            const { body } = await request(app).post('/users').send(invalidData).expect(400);

            expect(body).toEqual({
                message: 'User data is invalid',
                errors: expect.arrayContaining([
                    {
                        field: 'fullName',
                        message: 'Full name is required'
                    },
                    {
                        field: 'email',
                        message: 'Email address is required'
                    },
                    {
                        field: 'password',
                        message: 'Password is required'
                    },
                    {
                        field: 'userType',
                        message: 'User type is required'
                    }
                ])
            });
        });

        it('should return status 400 for user with invalid email format', async () => {
            const invalidData = {
                ...validUserData,
                email: 'invalid-email'
            };

            const { body } = await request(app).post('/users').send(invalidData).expect(400);

            expect(body.errors).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        field: 'email',
                        message: 'Please provide a valid email address'
                    })
                ])
            );
        });

        describe('password validation', () => {
            it('should return status 400 for user with short password', async () => {
                const invalidData = {
                    ...validUserData,
                    password: 'short'
                };

                const { body } = await request(app).post('/users').send(invalidData).expect(400);

                expect(body.errors).toEqual(
                    expect.arrayContaining([
                        expect.objectContaining({
                            field: 'password',
                            message: 'Password must be between 8 and 64 characters'
                        })
                    ])
                );
            });

            it('should return status 400 for user with password missing digit', async () => {
                const invalidData = {
                    ...validUserData,
                    password: 'NoDigitPassword'
                };

                const { body } = await request(app).post('/users').send(invalidData).expect(400);

                expect(body.errors).toEqual(
                    expect.arrayContaining([
                        expect.objectContaining({
                            field: 'password',
                            message: 'Password must contain at least one digit (0-9)'
                        })
                    ])
                );
            });

            it('should return status 400 for user with password missing lowercase', async () => {
                const invalidData = {
                    ...validUserData,
                    password: 'NOLOWERCASE123'
                };

                const { body } = await request(app).post('/users').send(invalidData).expect(400);

                expect(body.errors).toEqual(
                    expect.arrayContaining([
                        expect.objectContaining({
                            field: 'password',
                            message: 'Password must contain at least one lowercase letter (a-z)'
                        })
                    ])
                );
            });

            it('should return status 400 for user with password missing uppercase', async () => {
                const invalidData = {
                    ...validUserData,
                    password: 'nouppercase123'
                };

                const { body } = await request(app).post('/users').send(invalidData).expect(400);

                expect(body.errors).toEqual(
                    expect.arrayContaining([
                        expect.objectContaining({
                            field: 'password',
                            message: 'Password must contain at least one uppercase letter (A-Z)'
                        })
                    ])
                );
            });
        });

        it('should return status 400 for user with invalid userType', async () => {
            const invalidData = {
                ...validUserData,
                userType: 'invalid-type'
            };

            const { body } = await request(app).post('/users').send(invalidData).expect(400);

            expect(body.errors).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        field: 'userType',
                        message: expect.stringContaining('User type must be one of')
                    })
                ])
            );
        });

        it('should return status 409 for user with duplicate email addresses', async () => {
            // Create first user
            const firstValidUserData = {
                ...validUserData,
                email: 'dude.duplicate@gmail.com'
            };

            await request(app).post('/users').send(firstValidUserData).expect(201);

            // Try to create second user with same email
            const { body } = await request(app).post('/users').send(firstValidUserData).expect(409);

            expect(body).toHaveProperty('message', 'Email already exists');
        });

        it('should accept all valid userTypes', async () => {
            const userTypes = ['student', 'teacher', 'parent', 'private tutor'];

            for (const userType of userTypes) {
                // Generate unique email and strip spaces
                const email = `dude.${userType.replace(/\s+/g, '')}@gmail.com`;
                const userData = {
                    ...validUserData,
                    email,
                    userType
                };

                const { body } = await request(app).post('/users').send(userData).expect(201);

                expect(body).toEqual(
                    expect.objectContaining({
                        email: email,
                        userType: userType
                    })
                );
            }
        });
    });

    describe('GET /users/:userID', () => {
        let createdUserID: string;
        const validUserData = {
            fullName: 'Test Testerson',
            email: 'test.testerson@gmail.com',
            password: 'Password123',
            userType: 'student'
        };

        beforeAll(async () => {
            // Create a test user before all tests
            const { body } = await request(app).post('/users').send(validUserData);

            createdUserID = body.ID;
        });

        it('should return user details for valid ID', async () => {
            const { body } = await request(app).get(`/users/${createdUserID}`).expect(200);

            expect(body).toEqual(
                expect.objectContaining({
                    ID: createdUserID,
                    fullName: validUserData.fullName,
                    email: validUserData.email,
                    userType: validUserData.userType,
                    created: expect.any(Number),
                    updated: expect.any(Number)
                })
            );

            // Password should not be in the response
            expect(body).not.toHaveProperty('password');
        });

        it('should return 404 for non-existent user ID', async () => {
            const nonExistentID = 'non-existent-id';

            const { body } = await request(app).get(`/users/${nonExistentID}`).expect(404);

            expect(body).toHaveProperty('message', `User with ID ${nonExistentID} not found`);
        });
    });
});
