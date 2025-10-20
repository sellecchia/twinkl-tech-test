import crypto from 'crypto';

export const hashPassword = async (password: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const salt = crypto.randomBytes(16).toString('hex');

        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) {
                reject(err);
                return;
            }

            resolve(`${salt}:${derivedKey.toString('hex')}`);
        });
    });
};

export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
        const [salt, hash] = storedHash.split(':');

        if (!salt || !hash) {
            reject(new Error('Invalid hash format'));
            return;
        }

        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) {
                reject(err);
                return;
            }

            resolve(hash === derivedKey.toString('hex'));
        });
    });
};
