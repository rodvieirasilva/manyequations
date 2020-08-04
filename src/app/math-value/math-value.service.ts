import { Observable, Observer, ReplaySubject } from 'rxjs';
import { Injectable } from '@angular/core';

// see https://stackoverflow.com/a/12709880/1203690
declare global {
  interface Window {
    hubReady: Observer<boolean>;
  }
}

@Injectable()
export class MathValueService {
  private readonly notifier: ReplaySubject<boolean>;
  private promise = Promise.resolve();

  constructor() {
    this.notifier = new ReplaySubject<boolean>();
    window.hubReady = this.notifier;
  }

  ready(): Observable<boolean> {
    return this.notifier;
  }

  typeset(element, mathValue) {
    this.promise = this.promise.then(
      () => {
        if ((window as any).MathJax.typesetPromise) {
          if (mathValue) {
            element.innerHTML = mathValue;
          }
          return (window as any).MathJax.typesetPromise();
        }
      }
    ).catch(
      (err) =>
        console.log('Typeset failed: ' + err.message)
    );
    return this.promise;
  }

  render(element: HTMLElement, mathValue: string) {
    return this.typeset(element, mathValue);
  }

  tex2svg(element, tex) {
    const MathJax = (window as any).MathJax;
    const options = MathJax.getMetricsFor(element, true);
    const html = MathJax.tex2svg(tex, options);
    element.appendChild(html);
  }
}
