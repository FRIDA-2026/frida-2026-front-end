"use server";

import type { DeleteState } from '@/models/states/DeleteState';
import { deleteDatasetService } from '@/services/dataset/DeleteDatasetService';

export const deleteDatasetAction = async (
    datasetId: number,
    prevState: DeleteState,
    password: string
): Promise<DeleteState> => {
    if (!password) {
        return {
            type: 'fail',
            error: 'You must provide a password to delete this dataset.',
            timestamp: Date.now(),
        };
    }

    try {
        await deleteDatasetService(datasetId, password);

        return {
            type: 'success',
            message: 'Dataset deleted successfully!',
            timestamp: Date.now(),
        };
    } catch (error: unknown) {
        let errorMessage = 'Unable to delete the dataset. Try again.';

        if (error instanceof Error) {
            errorMessage = error.message;
        }

        return {
            type: 'fail',
            error: errorMessage,
            timestamp: Date.now(),
        };
    }
};