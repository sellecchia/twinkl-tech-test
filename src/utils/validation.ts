import { UserModel, UserType, ValidationError } from '../types';

/**
 * Password validation rules:
 * - Between 8 and 64 characters
 * - Must contain at least one digit (0-9)
 * - Must contain at least one lowercase letter (a-z)
 * - Must contain at least one uppercase letter (A-Z)
 */
export const validatePassword = (password: string): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (!password || password.length < 8 || password.length > 64) {
        errors.push({
            field: 'password',
            message: 'Password must be between 8 and 64 characters'
        });
    }

    if (!/\d/.test(password)) {
        errors.push({
            field: 'password',
            message: 'Password must contain at least one digit (0-9)'
        });
    }

    if (!/[a-z]/.test(password)) {
        errors.push({
            field: 'password',
            message: 'Password must contain at least one lowercase letter (a-z)'
        });
    }

    if (!/[A-Z]/.test(password)) {
        errors.push({
            field: 'password',
            message: 'Password must contain at least one uppercase letter (A-Z)'
        });
    }

    return errors;
};

export const validateUserSignup = (userData: UserModel): ValidationError[] => {
    const errors: ValidationError[] = [];

    if (!userData.fullName || userData.fullName.trim() === '') {
        errors.push({
            field: 'fullName',
            message: 'Full name is required'
        });
    }

    if (!userData.email || userData.email.trim() === '') {
        errors.push({
            field: 'email',
            message: 'Email address is required'
        });
    } else {
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(userData.email)) {
            errors.push({
                field: 'email',
                message: 'Please provide a valid email address'
            });
        }
    }

    if (!userData.password) {
        errors.push({
            field: 'password',
            message: 'Password is required'
        });
    } else {
        // Add password validation errors
        errors.push(...validatePassword(userData.password));
    }

    if (!userData.userType || userData.userType.trim() === '') {
        errors.push({
            field: 'userType',
            message: 'User type is required'
        });
    } else {
        // Validate user type is one of the allowed values
        const allowedUserTypes = [UserType.STUDENT, UserType.TEACHER, UserType.PARENT, UserType.PRIVATE_TUTOR];
        if (!allowedUserTypes.includes(userData.userType)) {
            errors.push({
                field: 'userType',
                message: `User type must be one of: ${allowedUserTypes.join(', ')}`
            });
        }
    }

    return errors;
};
