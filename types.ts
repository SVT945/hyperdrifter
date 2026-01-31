export interface Rotation4D {
  xy: number;
  xz: number;
  xw: number;
  yz: number;
  yw: number;
  zw: number;
}

export interface Message {
  role: 'system' | 'user' | 'ai';
  text: string;
}

export interface GameState {
  messages: Message[];
  rotation: Rotation4D;
  isThinking: boolean;
  hyperLevel: number;
}

export interface Point4D {
  x: number;
  y: number;
  z: number;
  w: number;
}