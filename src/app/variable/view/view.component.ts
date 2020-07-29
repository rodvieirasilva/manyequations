import { Component, OnInit, Input, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Variable } from '../variable';
import { Equation } from 'src/app/equation/equation.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MathValueService } from '../../math-value/math-value.service';

@Component({
  selector: 'app-variable-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, AfterViewInit {

  @Input() variable: Variable;
  @Input() equation: Equation;

  @ViewChild('mathValue') mathValue: ElementRef;
  @ViewChild('description') description: ElementRef;

  siblingVariables: Array<Variable> = [];
  form: FormGroup;
  result = 0.0;

  constructor(private formBuilder: FormBuilder, public mathValueService: MathValueService) {

  }

  ngOnInit(): void {
    const groupConfig = {};
    for (const v of this.equation.variables) {
      if (v !== this.variable) {
        this.siblingVariables.push(v);
        groupConfig[v.id] = [v.defaultValue, Validators.compose([Validators.required])];
      }
    }
    this.form = this.formBuilder.group(
      groupConfig
    );
  }

  ngAfterViewInit(): void {
    this.mathValue.nativeElement.innerHTML = this.variable.mathValue.rendered;
    this.description.nativeElement.innerHTML = this.variable.description;
  }

  calc(): void {
    let command = ``;
    for (const v of this.siblingVariables) {
      command += `var ${v.id}= ${this.form.get(v.id).value};`;
    }
    command += this.variable.toCalc;
    // tslint:disable-next-line: no-eval
    this.result = eval(command);
    console.log(this.result);
  }

}
