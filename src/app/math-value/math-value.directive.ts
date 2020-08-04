import { Directive, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, Output, AfterContentChecked } from '@angular/core';
import { MathValueService } from './math-value.service';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';


@Directive({
  selector: '[appMathValue]'
})
export class MathValueDirective implements OnInit, OnChanges, OnDestroy, AfterContentChecked {
  private alive$ = new Subject<boolean>();

  private ready: boolean;
  private limit = 5;
  private count = 0;

  @Input()
  private appMathValue: string;

  private readonly _el: HTMLElement;

  constructor(
    private service: MathValueService,
    private el: ElementRef) {
    this._el = el.nativeElement as HTMLElement;
  }

  ngAfterContentChecked(): void {

  }

  ngOnInit(): void {
    this.service
      .ready()
      .pipe(
        take(1),
        takeUntil(this.alive$)
      ).subscribe(() => this.service.render(this._el, this.appMathValue));
  }

  async ngOnChanges(changes: SimpleChanges): Promise<void> {
    const delay = (function () {
      let timer = undefined;
      return function (callback, ms) {
        clearTimeout(timer);
        timer = setTimeout(callback, ms);
      };
    })();
    delay(() => {
      this.service.render(this._el, changes.appMathValue.currentValue).then(() => {
        this.ready = true;
      }
      );
    }, 500);
  }

  ngOnDestroy(): void {
    this.alive$.next(false);
  }
}
