export type Scene = {
  id: string;
  sceneNumber: string;
  description: string;
  time: string;
};

export type CastMember = {
  id: string;
  name: string;
  character: string;
  callTime: string;
};

export type CallSheet = {
  schemaVersion: 1;
  shootDate: string;
  location: string;
  generalCallTime: string;
  scenes: Scene[];
  cast: CastMember[];
};

export type MobileView = 'edit' | 'preview';

export type ToastMessage = {
  id: string;
  text: string;
  tone?: 'default' | 'success' | 'error';
};

export type ValidationErrors<T extends string> = Partial<Record<T, string>>;
