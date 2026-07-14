export interface ActionSuccess {
  type: 'success';
  message?: string;
}

export interface ActionFail {
  type: 'fail';
  error?: string;
}

export interface ActionIdle {
  type: 'idle';
}

export type ActionState = ActionSuccess | ActionFail | ActionIdle;
