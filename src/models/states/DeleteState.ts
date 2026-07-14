export interface DeleteSuccess {
  type: 'success';
  message: string;
  timestamp: number;
}

export interface DeleteFail {
  type: 'fail';
  error: string;
  timestamp: number;
}

export interface DeleteIdle {
  type: 'idle';
}

export type DeleteState = DeleteSuccess | DeleteFail | DeleteIdle;
