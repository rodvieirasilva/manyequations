import { MathValue } from '../math-value/math-value';
import { Axis } from '../axis/axis.enum';

export class Variable {
  id: string;
  name: string;
  mathValue: MathValue;
  toCalc: string;
  description: string;
  startDefaultValue: number;
  endDefaultValue: number;
  ticksDefaultValue: number;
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

  plot(funcGetValue, labels, stepIdVar): any {
    const data = [];
    for (const value of labels) {
      data.push(
        this.calc((vId) => {
          if (vId === stepIdVar) {
            return value;
          }
          return funcGetValue(vId);
        })
      );
    }
    return { data, labels };
  }
}
