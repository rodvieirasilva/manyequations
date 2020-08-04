import { Component, OnInit, Input, ViewChild, ElementRef, AfterViewInit, ViewEncapsulation } from '@angular/core';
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
    this.variable.siblings = [];
    for (const v of this.equation.variables) {
      if (v !== this.variable) {
        this.variable.siblings.push(v);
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
    this.result = this.variable.calc((vId) => this.form.get(vId).value);
    console.log(this.result);
  }

}
