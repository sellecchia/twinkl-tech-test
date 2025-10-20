export interface ValidationError {
    field: string;
    message: string;
}

export enum UserType {
    STUDENT = 'student',
    TEACHER = 'teacher',
    PARENT = 'parent',
    PRIVATE_TUTOR = 'private tutor'
}

export interface UserModel {
    ID: string;
    fullName: string;
    email: string;
    password: string;
    userType: UserType;
    created: number;
    updated: number;
}
