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
  siblings: Array<Variable>;

  calc(funcGetValue: CallableFunction): any {
    let command = ``;
    for (const v of this.siblings) {
      command += `var ${v.id}= ${funcGetValue(v.id)};`;
    }
    command += this.toCalc;
    // tslint:disable-next-line: no-eval
    return eval(command);
  }

  plot(funcGetValue, minValue: number, maxValue: number, stepValue: number, stepIdVar): any {
    const data = [];
    const labels = [];
    for (let i = minValue; i <= maxValue && stepValue > 0; i += stepValue) {
      labels.push(i);
      data.push(
        this.calc((vId) => {
          if (vId === stepIdVar) {
            return i;
          }
          return funcGetValue(vId);
        })
      );
    }
    return { data, labels };
  }
}
