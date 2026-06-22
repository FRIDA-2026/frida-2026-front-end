interface DownloadSuccess {
    type: 'success';
    message: string;
    timestamp: number;
}

interface DownloadFail {
    type: 'fail';
    error: string;
    timestamp: number;
}

interface DownloadIdle {
    type: 'idle';
}

export type DownloadState = DownloadSuccess | DownloadFail | DownloadIdle;