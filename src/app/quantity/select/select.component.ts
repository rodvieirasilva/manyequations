import { Component, OnInit, Input, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { FormControl, AbstractControl, FormGroup } from '@angular/forms';
import { ReplaySubject, Subject } from 'rxjs';
import { MatSelect } from '@angular/material/select';
import { UNITS } from '../../unit/si-units';
import { takeUntil, take } from 'rxjs/operators';
import { ErrorStateMatcher } from '@angular/material/core';

@Component({
  selector: 'app-quantity-select',
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss']
})
export class SelectComponent implements OnInit, AfterViewInit, OnDestroy {

  @Input() form: FormGroup;
  @Input() public formControlName: string;
  @Input() public control: FormControl;
  @Input() public errorStateMatcher: ErrorStateMatcher;


  itens: Array<string>;
  last = 0;

  public filterCtrl: FormControl = new FormControl();

  public filteredItens: ReplaySubject<string[]> = new ReplaySubject<string[]>(1);

  @ViewChild('select', { static: true }) select: MatSelect;

  protected _onDestroy = new Subject<void>();

  constructor() {
    const dict = {};
    for (const section in UNITS.sections) {
      if (UNITS.sections.hasOwnProperty(section)) {
        for (const unit in UNITS.sections[section]) {
          if (UNITS.sections[section].hasOwnProperty(unit)) {
            dict[UNITS.sections[section][unit].key] = UNITS.sections[section][unit].key;
          }
        }
      }
    }
    this.itens = Object.keys(dict);
    this.last = this.itens.length;
  }

  setValue(value: string): void {
    if (value) {
      for (const item of this.itens) {
        if (item === value) {
          this.control.setValue(value);
          return;
        }
      }
      this.itens.push(value);
      this.filteredItens.next(this.itens.slice());
      this.control.setValue(value);
      this.last = this.itens.length;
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
    let search = this.filterCtrl.value;
    if (!search) {
      this.filteredItens.next(this.itens.slice());
      return;
    }
    search = search.toLowerCase();
    const filtered = this.itens.filter(unit => this.indexOf(unit, search));
    if (search.length > 2 && filtered.indexOf(search) === -1) {
      filtered.push(search);
      this.itens[this.last] = search;
    }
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
