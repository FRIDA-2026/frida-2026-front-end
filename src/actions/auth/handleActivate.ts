'use server';

import { AuthState } from '@/models/states/AuthState';
import { activateRequest } from '@/services/auth/activateService';

export async function handleActivate(token: string): Promise<AuthState> {
    if (!token) {
        return {
            type: 'fail',
            error: 'No token provided.',
        };
    }

    try {
        await activateRequest(token);
        return {
            type: 'success',
        };
    } catch (exc) {
        const error = exc instanceof Error ? exc.message : 'Something went wrong.';
        return {
            type: 'fail',
            error: error,
        };
    }
}
