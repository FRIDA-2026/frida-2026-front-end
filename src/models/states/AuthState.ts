interface Success {
  type: "success";
  datasetId?: string;
}

interface Fail {
  type: "fail";
  error?: string;
  details?: {
    [key: string]: { errors: string[] }
  }
}

export type AuthState = Success | Fail