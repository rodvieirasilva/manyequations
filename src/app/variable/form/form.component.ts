import { Component, Inject, Optional, OnInit, ViewChild, OnDestroy, AfterViewInit, AfterContentChecked, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroupDirective, NgForm, Validators, FormGroup, FormBuilder, AbstractControl } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Variable } from '../variable';
import { MathValue } from 'src/app/math-value/math-value';
import { MathValueType } from 'src/app/math-value/mathe-value-type.enum';
import { MatSelect } from '@angular/material/select';
import { ReplaySubject, Subject } from 'rxjs';
import { Axis } from '../../axis/axis.enum';
import { takeUntil } from 'rxjs/operators';


export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class FormComponent implements OnInit, AfterViewInit, OnDestroy, AfterContentChecked {

  matcher = new MyErrorStateMatcher();

  action: string;
  form: FormGroup;
  variable: Variable;

  protected _onDestroy = new Subject<void>();

  get id(): AbstractControl {
    return this.form.get('id');
  }

  get name(): AbstractControl {
    return this.form.get('name');
  }

  get mathValue(): AbstractControl {
    return this.form.get('mathValue');
  }

  get toCalc(): AbstractControl {
    return this.form.get('toCalc');
  }

  get description(): AbstractControl {
    return this.form.get('description');
  }

  get minSliderValue(): AbstractControl {
    return this.form.get('minSliderValue');
  }

  get maxSliderValue(): AbstractControl {
    return this.form.get('maxSliderValue');
  }

  get stepSliderValue(): AbstractControl {
    return this.form.get('stepSliderValue');
  }

  get defaultAxis(): FormControl {
    return this.form.get('defaultAxis') as FormControl;
  }

  get defaultValue(): AbstractControl {
    return this.form.get('defaultValue');
  }

  get defaultUnit(): AbstractControl {
    return this.form.get('defaultUnit');
  }

  get quantity(): AbstractControl {
    return this.form.get('quantity');
  }

  constructor(
    public dialogRef: MatDialogRef<FormComponent>,
    @Inject(MAT_DIALOG_DATA) private data: any,
    private formBuilder: FormBuilder
  ) {
    this.form = this.formBuilder.group({
      name: [null, Validators.required],
      id: [null],
      mathValue: [null, Validators.required],
      toCalc: [null],
      description: [null],
      minSliderValue: [null],
      maxSliderValue: [null],
      stepSliderValue: [null],
      defaultAxis: [null],
      defaultValue: [null],
      defaultUnit: [null],
      quantity: [null]
    });
  }

  ngAfterContentChecked(): void {

  }
  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }
  ngAfterViewInit(): void {

    setTimeout(() => this.fillForm());

  }

  ngOnInit(): void {

  }

  fillForm(): void {
    this.action = this.data.action;
    this.variable = this.data.variable;
    if (!this.variable) {
      this.variable = new Variable();
      this.variable.name = 'example';
      this.variable.mathValue = new MathValue(MathValueType.stex, '$$e$$', undefined);
    }
    this.name.setValue(this.variable.name);
    this.id.setValue(this.variable.id || this.normalizeId(this.name.value));
    this.mathValue.setValue(this.variable.mathValue);
    this.toCalc.setValue(this.variable.toCalc || '\n\n\n\n');
    this.description.setValue(this.variable.description);
    this.minSliderValue.setValue(this.variable.minSliderValue || 0);
    this.maxSliderValue.setValue(this.variable.maxSliderValue || 0);
    this.stepSliderValue.setValue(this.variable.stepSliderValue || 0);
    this.defaultAxis.setValue(Axis[(this.variable.defaultAxis || Axis.undefined) as Axis]);
    this.defaultValue.setValue(this.variable.defaultValue || 0);
    this.defaultUnit.setValue(this.variable.defaultUnit);
    this.quantity.setValue(this.variable.quantity);

    this.name.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        this.id.setValue(
          this.normalizeId(this.name.value)
        );
      });
  }

  doAction() {
    this.variable.id = this.id.value;
    this.variable.name = this.name.value;
    this.variable.mathValue = this.mathValue.value;
    let toCalcStr = this.toCalc.value.trim();
    if (toCalcStr.length === 0) {
      toCalcStr = undefined;
    }
    this.variable.toCalc = toCalcStr;
    this.variable.description = this.description.value;
    this.variable.minSliderValue = this.minSliderValue.value;
    this.variable.maxSliderValue = this.maxSliderValue.value;
    this.variable.stepSliderValue = this.stepSliderValue.value;
    this.variable.defaultAxis = Axis[(this.defaultAxis.value || 'undefined') as string];
    this.variable.defaultValue = this.defaultValue.value;
    this.variable.defaultUnit = this.defaultUnit.value;
    this.variable.quantity = this.quantity.value;

    this.dialogRef.close({ event: this.action, data: this.variable });
  }

  closeDialog() {
    this.dialogRef.close({ event: 'Cancel' });
  }

  normalizeId(value: string): string {
    return value.
      toLowerCase().
      normalize('NFD').
      replace(/[\u0300-\u036f]/g, '').
      replace(/[\s\-]/g, '_').
      replace(/[^a-z0-9]/g, '').
      replace(/^[0-9]+/g, '');
  }
}
