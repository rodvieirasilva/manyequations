import type { Timestamp } from 'firebase/firestore';

export type Locale = 'en' | 'pt-BR' | 'es';

export type LocalizedTextMap = Record<string, string>;

export type MathValueType = 'stex' | 'html';

export interface MathValue {
  type: MathValueType;
  text: string;
}

export type Axis = 'X' | 'Y' | '';

export interface Variable {
  id: string;
  name: string;
  mathValue: MathValue;
  toCalc: string;
  description?: string;
  startDefaultValue?: number;
  endDefaultValue?: number;
  ticksDefaultValue?: number;
  defaultAxis?: Axis;
  defaultValue?: number;
  defaultUnit?: string;
  quantity?: string;
}

export interface Equation {
  id: string;
  name: string;
  mathValue: MathValue;
  description: string;
  tags?: string[];
  likedBy?: string[];
  author_uid: string;
  createAt?: Timestamp | Date | string | null;
  updateAt?: Timestamp | Date | string | null;
  variables: Variable[];
}

export type EquationInput = Omit<Equation, 'id' | 'createAt' | 'updateAt' | 'likedBy'>;
