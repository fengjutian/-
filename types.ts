
export enum GestureState {
  NONE = 'NONE',
  EXPLODE = 'EXPLODE',
  TREE = 'TREE'
}

export interface ParticleData {
  position: [number, number, number];
  color: string;
  type: 'sphere' | 'box';
  id: number;
}
