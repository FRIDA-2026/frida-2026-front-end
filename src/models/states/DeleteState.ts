export type DeleteState = {
    type: 'idle' | 'success' | 'fail';
    message?: string;
    error?: string;
    timestamp?: number;
};