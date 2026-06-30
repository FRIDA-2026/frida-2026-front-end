'use client';

import type { DeleteState } from '@/models/states/DeleteState';
import { deleteDatasetService } from '@/services/dataset/DeleteDatasetService';

export const deleteDatasetAction = async (
    datasetId: number,
    prevState: DeleteState,
    formData?: FormData
): Promise<DeleteState> => {
    try {
        await deleteDatasetService(datasetId);

        return {
            type: 'success',
            message: 'Dataset deleted successfully!',
            timestamp: Date.now(),
        };
    } catch {
        return {
            type: 'fail',
            error: 'Unable to delete the dataset. Try again.',
            timestamp: Date.now(),
        };
    }
};