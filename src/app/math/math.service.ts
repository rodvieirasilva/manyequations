import { Observable, Observer, ReplaySubject } from 'rxjs';
import { Injectable } from '@angular/core';

// see https://stackoverflow.com/a/12709880/1203690
declare global {
  interface Window {
    hubReady: Observer<boolean>;
  }
}


export interface MathService {
  ready(): Observable<boolean>;

  render(element: HTMLElement, math?: string): void;
}

@Injectable()
export class MathServiceImpl implements MathService {
  private readonly notifier: ReplaySubject<boolean>;
  private promise = Promise.resolve();

  constructor() {
    console.log(`service constructor`);
    this.notifier = new ReplaySubject<boolean>();
    window.hubReady = this.notifier;
  }

  ready(): Observable<boolean> {
    return this.notifier;
  }

  typeset(element, math) {
    this.promise = this.promise.then(
      () => {
        if (math) {
          element.innerHTML = math;
        }
        return (window as any).MathJax.typesetPromise();
      }
    ).catch(
      (err) =>
        console.log('Typeset failed: ' + err.message)
    );
    return this.promise;
  }

  render(element: HTMLElement, math: string): void {
    this.typeset(element, math);
  }
}