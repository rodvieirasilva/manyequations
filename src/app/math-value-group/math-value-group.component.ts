import { Component, OnInit, AfterViewInit, Input, HostBinding, ViewChild, forwardRef, OnDestroy, ElementRef } from '@angular/core';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatTabGroup } from '@angular/material/tabs';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl } from '@angular/forms';
import { MatFormFieldControl } from '@angular/material/form-field';
import { Subject } from 'rxjs';
import { MathValue } from '../math-value/math-value';
import { MatCodemirrorComponent } from 'src/app/mat-codemirror/mat-codemirror.component';
import { MathValueType } from '../math-value/mathe-value-type.enum';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-math-value-group',
  templateUrl: './math-value-group.component.html',
  styleUrls: ['./math-value-group.component.scss'],
  providers: [
    { provide: MatFormFieldControl, useExisting: MathValueGroupComponent },
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => MathValueGroupComponent),
    }
  ],
})
export class MathValueGroupComponent extends MatFormFieldControl<MathValue> implements OnInit, ControlValueAccessor,
  OnDestroy, AfterViewInit {

  @HostBinding('attr.aria-describedby') describedBy = '';
  private static materialId = 0;
  stateChanges = new Subject<void>();
  @HostBinding() id = `mat-value-group-component-${MathValueGroupComponent.materialId++}`;

  @ViewChild('tabGroup', { static: true }) tabGroup: MatTabGroup;
  @ViewChild('appMathValue') appMathValueElement: ElementRef;

  @Input() formControlName;
  @Input() errorStateMatcher: ErrorStateMatcher;

  protected _onDestroy = new Subject<void>();
  stexForm: FormControl = new FormControl();

  @ViewChild(MatCodemirrorComponent) matCodemirrorComponent;

  @Input() mathValue: MathValue;

  html: string;

  fnOnChange;
  fnOnTouched;

  editorConfig = {
    toolbar: {
      items: [
        'MathType',
        'ChemType',
        'specialCharacters',
      ]
    },
    language: 'en',
    image: {
      toolbar: [
        'imageTextAlternative',
        'imageStyle:full',
        'imageStyle:side'
      ]
    },
    table: {
      contentToolbar: [
        'tableColumn',
        'tableRow',
        'mergeTableCells'
      ]
    },
    licenseKey: '',

  };

  constructor() {
    super();
  }
  ngAfterViewInit(): void {
    this.stexForm.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        this.onChange(this.stexForm.value);
      });
  }

  ngOnInit(): void {

  }

  setDescribedByIds(ids: string[]): void {
    this.describedBy = ids.join(' ');
  }

  onContainerClick(event: MouseEvent) { }

  set value(val: MathValue | null) {
    this.mathValue = val;
    this.stateChanges.next();
  }

  get value() {
    return this.mathValue;
  }

  valToIndex(val) {
    return Object.keys(MathValueType).findIndex(type => { type === val.type });
  }

  indexToVal(index) {
    return Object.keys(MathValueType)[index];
  }

  onChange(text): void {
    let rendered;
    if (this.appMathValueElement?.nativeElement) {
      const mjx = this.appMathValueElement.nativeElement.getElementsByTagName('mjx-container')[0];
      if (mjx) {
        rendered = mjx.innerHTML;
      }
    }
    this.mathValue = new MathValue(this.indexToVal(this.tabGroup.selectedIndex), text, rendered || this.mathValue?.rendered);
    if (this.fnOnChange) {
      this.fnOnChange(this.mathValue);
    }
    if (this.fnOnChange) {
      this.fnOnTouched(this.mathValue);
    }
  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
    this.stateChanges.complete();
  }

  writeValue(val: any): void {
    if (val && val.type && val.value && val.value.text) {
      this.tabGroup.selectedIndex = this.valToIndex(val);
      if (val.type === MathValueType.stex) {
        this.stexForm.setValue(val.value.text);
      }
    }
  }

  registerOnChange(fn: any): void {
    this.fnOnChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.fnOnTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {

  }
}
