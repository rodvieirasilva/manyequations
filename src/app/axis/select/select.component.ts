import { Component, OnInit, Input, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';
import { MatSelect } from '@angular/material/select';
import { takeUntil, take } from 'rxjs/operators';
import { Axis } from '../axis.enum';
import { ErrorStateMatcher } from '@angular/material/core';

@Component({
  selector: 'app-axis-select',
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss']
})
export class SelectComponent implements OnInit, AfterViewInit, OnDestroy {

  @Input() form: FormGroup;
  @Input() public formControlName: string;
  @Input() public control: FormControl;
  @Input() public errorStateMatcher: ErrorStateMatcher;


  itens: Array<string>;

  public filterCtrl: FormControl = new FormControl();

  public filteredItens: ReplaySubject<string[]> = new ReplaySubject<string[]>(1);

  @ViewChild('select', { static: true }) select: MatSelect;

  protected _onDestroy = new Subject<void>();

  constructor() {
    this.itens = [];
    const keys = Object.keys(Axis);
    for (const axis in keys) {
      if (keys.hasOwnProperty(axis)) {
        this.itens.push(keys[axis]);
      }
    }
  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  ngAfterViewInit(): void {
    this.setInitialValue();
  }

  ngOnInit(): void {
    // load the initial bank itens
    this.filteredItens.next(this.itens.slice());
    // itensen for search field value changes
    this.filterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        this.filter();
      });
  }

  protected setInitialValue() {
    this.filteredItens
      .pipe(take(1), takeUntil(this._onDestroy))
      .subscribe(() => {
        // setting the compareWith property to a comparison function
        // triggers initializing the selection according to the initial value of
        // the form control (i.e. _initializeSelection())
        // this needs to be done after the filteredBanks are loaded initially
        // and after the mat-option elements are available
        this.select.compareWith = (a: string, b: string) => a && b && a === b;
      });
  }

  protected filter(): void {
    if (!this.itens) {
      return;
    }
    const search = this.filterCtrl.value;
    if (!search) {
      this.filteredItens.next(this.itens.slice());
      return;
    }
    const filtered = this.itens.filter(unit => this.indexOf(unit, search));

    this.filteredItens.next(
      filtered
    );
  }

  private indexOf(unit, search): boolean {
    return this.
      normalize(unit).
      indexOf(this.normalize(search)) > -1
      ;
  }

  private normalize(val): string {
    return val.toLowerCase().
      normalize('NFD').
      replace(/[\u0300-\u036f]/g, '');
  }
}
