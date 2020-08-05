import { Variable } from '../variable/variable';
import { Axis } from '../axis/axis.enum';
import { MathValue } from '../math-value/math-value';

export class Equation {
  id: string;
  name: string;
  mathValue: MathValue;
  description: string;
  createAt: Date;
  updateAt: Date;
  author_uid: string;
  variables: Array<Variable> = [];

  static fromFirestore(data: any): Equation {
    const eq = new Equation();
    return eq.fromFirestore(data);
  }

  toStore(): any {
    const store = {
      id: this.id,
      name: this.name,
      mathValue: this.mathValue.value,
      description: this.description,
      createAt: this.createAt,
      updateAt: this.updateAt,
      author_uid: this.author_uid,
      variables: this.variables.map(
        (va) => {
          const variable =  {
            name: va.name,
            id: va.id,
            mathValue: va.mathValue.value,
            toCalc: va.toCalc,
            description: va.description,
            startDefaultValue: va.startDefaultValue,
            endDefaultValue: va.endDefaultValue,
            ticksDefaultValue: va.ticksDefaultValue,
            defaultAxis: Axis[va.defaultAxis],
            defaultValue: va.defaultValue,
            defaultUnit: va.defaultUnit,
            quantity: va.quantity,
          };
          Object.keys(variable).forEach(key => variable[key] === undefined && delete variable[key]);
          return variable;
        }
      )
    };

    Object.keys(store).forEach(key => store[key] === undefined && delete store[key]);
    return store;
  }

  fromFirestore(data: any): Equation {
    this.id = data.id;
    this.name = data.name;
    this.mathValue = new MathValue(data.mathValue?.type, data.mathValue?.text, data.mathValue?.rendered);
    this.description = data.description;
    this.createAt = data.createAt;
    this.updateAt = data.updateAt;
    this.author_uid = data.author_uid;
    this.variables = data.variables.map(v => {
      const variable = new Variable();
      variable.name = v.name;
      variable.id = v.id;
      variable.mathValue = new MathValue(v.mathValue?.type, v.mathValue?.text, v.mathValue?.rendered);
      variable.toCalc = v.toCalc;
      variable.description = v.description;
      variable.startDefaultValue = v.startDefaultValue;
      variable.endDefaultValue = v.endDefaultValue;
      variable.ticksDefaultValue = v.ticksDefaultValue;
      variable.defaultAxis = Axis[v.defaultAxis as string];
      variable.defaultValue = v.defaultValue;
      variable.defaultUnit = v.defaultUnit;
      variable.quantity = v.quantity;
      return variable;
    });
    return this;
  }

}
