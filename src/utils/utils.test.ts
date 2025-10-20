import { hashPassword, verifyPassword } from './crypto';

describe('Crypto', () => {
    describe('hashPassword', () => {
        it('should hash a password', async () => {
            const password = 'Password123';
            const hashedPassword = await hashPassword(password);

            expect(hashedPassword).toBeDefined();
            expect(hashedPassword).not.toBe(password);
            expect(hashedPassword).toContain(':');
        });

        it('should generate different hashes for same password', async () => {
            const password = 'Password123';
            const hash1 = await hashPassword(password);
            const hash2 = await hashPassword(password);

            expect(hash1).not.toBe(hash2);
        });
    });

    describe('verifyPassword', () => {
        it('should verify the correct password', async () => {
            const password = 'Password123';
            const hashedPassword = await hashPassword(password);

            const isValid = await verifyPassword(password, hashedPassword);
            expect(isValid).toBe(true);
        });

        it('should reject an incorrect password', async () => {
            const password = 'Password123';
            const wrongPassword = 'WrongPassword123';
            const hashedPassword = await hashPassword(password);

            const isValid = await verifyPassword(wrongPassword, hashedPassword);
            expect(isValid).toBe(false);
        });

        it('should reject an invalid hash format', async () => {
            const password = 'Password123';
            const invalidHash = 'invalid-hash-format';

            await expect(verifyPassword(password, invalidHash)).rejects.toThrow('Invalid hash format');
        });
    });
});
