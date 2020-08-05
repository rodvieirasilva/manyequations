import { Injectable } from '@angular/core';
import { LabelMethod } from './label-method';

@Injectable({
  providedIn: 'root'
})
export class LooseLabelMethod implements LabelMethod {

  eps = 1e-10;

  constructor() { }

  labels(min: number, max: number, ntick: number): Array<number> {
    const intervals: Array<number> = [];
    //nfrac: int;
    let nfrac;
    //d: real; tick mark spacing
    let d;
    //graphmin, graphmax: real; graph range min and max
    let graphmin;
    let graphmax;
    //range, x: real;
    let range, x;
    //begin
    //range ← nicenum(max – min, false);
    range = this.nicenum(max - min, false);

    //d ← nicenum(range/(ntick – 1), true);
    d = this.nicenum(range / (ntick - 1), true);

    //graphmin ← floor(min/d)*d;
    graphmin = Math.floor(min / d) * d;

    //graphmax ← ceiling(max/d)*d;
    graphmax = Math.ceil(max / d) * d;

    //nfrac ← max( – floor(logl0(d)), 0); number of fractional digits to show
    nfrac = Math.max(-Math.floor(this.log10(d)), 0);
    //number of fractional digits to show
    //for x← graphmin to graphmax + .5 * d step d do
    for (x = graphmin; x <= graphmax + (.5 * d); x += d) {
      //put tick mark at x, with a numerical label showing nfrac fraction digits
      intervals.push(this.roundTo(x, nfrac));
      //endloop;
    }

    return intervals;
    //endproc loose_label;
  }

  //nicenum: find a“ nice” number approximately equal to x.
  //Round the number
  //if round = true, take ceiling
  //if round = false.


  //function nicenum(x: real; round: boolean): real;
  nicenum(x, round) {
    //exp: int;exponent of x
    let exp;
    //f: real;fractional part of x
    let f;
    //nf: real;nice,
    let nf;
    //rounded fraction
    //begin
    //exp← floor(logl0(x));
    exp = Math.floor(this.log10(x));
    //f← x / expt(10., exp);between 1 and 10
    f = x / (Math.pow(10, exp));

    //if round then
    if (round) {

      if (f < 1.5) { //if f < 1.5 then nf← 1.;
        nf = 1.;
      } else if (f < 3) { //else if f < 3. then nf← 2.;
        nf = 2.;
      } else if (f < 7) { //else if f < 7. then nf← 5.;
        nf = 5.;
      } else { //else nf← 10.;
        nf = 10.;
      }
    }
    //    else
    else {

      if (f <= 1.) { //if f≤ 1. then nf← 1.;
        nf = 1.;
      } else if (f <= 2.) { //else if f≤ 2. then nf← 2.
        nf = 2.;
      } else if (f <= 5.) { //else if f≤ 5. then nf← 5.;
        nf = 5.;
      } else {
        nf = 10.;
      }
    }
    //return nf * expt(10., exp);
    return nf * (Math.pow(10., exp));
    //  endfunc nicenum;
  }

  /*
   * Round numbers with places
   */
  roundTo(x, places): number {
    return +(Math.round(parseFloat(x + 'e+' + places)) + 'e-' + places);
  }

  /*
  * log in base 10
  */
  log10(n): number {
    return Math.log(n) / Math.LN10;
  }

}
