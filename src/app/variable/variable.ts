import { MathValue } from '../math-value/math-value';
import { Axis } from '../axis/axis.enum';

export class Variable {
  id: string;
  name: string;
  mathValue: MathValue;
  toCalc: string;
  description: string;
  minSliderValue: number;
  maxSliderValue: number;
  stepSliderValue: number;
  defaultAxis: Axis;
  defaultValue: number;
  defaultUnit: string;
  quantity: string;
}
