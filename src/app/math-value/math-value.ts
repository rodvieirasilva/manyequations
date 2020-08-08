import { MathValueType } from './mathe-value-type.enum';

export class MathValue {
  stex: string;
  html: string;
  type: MathValueType;

  constructor(type: string | MathValueType, value: string) {
    if (typeof (type) === 'string') {
      type = MathValueType[type];
    }
    this.type = type as MathValueType;
    if (this.type == MathValueType.stex) {
      this.stex = value;
    } else if (this.type == MathValueType.html) {
      this.html = value;
    } else {
      this.type = MathValueType.stex;
      this.stex = value;
    }
  }

  get value() {
    if (this.stex) {
      return { type: MathValueType[MathValueType.stex], text: this.stex };
    }
    else if (this.html) {
      return { type: MathValueType[MathValueType.html], text: this.html };
    }
    return { type: MathValueType[MathValueType.stex], text: this.stex };
  }

  get text() {
    if (this.stex) {
      return this.stex;
    }
    else if (this.html) {
      return this.html;
    }
    return this.stex;
  }
}
