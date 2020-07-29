import { Directive, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, Output } from '@angular/core';
import { MathValueService } from './math-value.service';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';


@Directive({
  selector: '[appMathValue]'
})
export class MathValueDirective implements OnInit, OnChanges, OnDestroy {
  private alive$ = new Subject<boolean>();

  @Input()
  private appMathValue: string;

  private readonly _el: HTMLElement;

  constructor(
    private service: MathValueService,
    private el: ElementRef) {
    this._el = el.nativeElement as HTMLElement;
  }

  ngOnInit() {
    this.service
      .ready()
      .pipe(
        take(1),
        takeUntil(this.alive$)
      ).subscribe(() => this.service.render(this._el, this.appMathValue));
  }

  async ngOnChanges(changes: SimpleChanges) {
    const delay = (function () {
      let timer = undefined;
      return function (callback, ms) {
        clearTimeout(timer);
        timer = setTimeout(callback, ms);
      };
    })();

    delay(() => {
      this.service.render(this._el, changes.appMathValue.currentValue);
    }, 500);
  }

  ngOnDestroy(): void {
    this.alive$.next(false);
  }
}
