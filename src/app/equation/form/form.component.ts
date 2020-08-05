import { Component, OnInit, ViewEncapsulation, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormControl, FormGroupDirective, FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';

import { AuthService } from '../../user/auth.service';
import { EquationService } from '../equation.service';
import { Equation } from '../equation.model';
import { MathValue } from '../../math-value/math-value';
import { MathValueType } from 'src/app/math-value/mathe-value-type.enum';
import { ListComponent as VarListComponent } from '../../variable/list/list.component';
import { MathValueService } from 'src/app/math-value/math-value.service';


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
export class FormComponent implements OnInit, AfterViewInit {

  form: FormGroup;
  id = '';
  mode = 'Edit';
  fork: boolean;
  isLoadingResults = false;
  @ViewChild(VarListComponent) varListComponent: VarListComponent;

  matcher = new MyErrorStateMatcher();

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private service: EquationService,
    private authService: AuthService,
    private mathValueService: MathValueService
  ) {
    this.form = this.formBuilder.group({
      name: [null, Validators.required],
      description: [null, Validators.required],
      mathValue: [null, Validators.required]
    });
  }

  ngAfterViewInit() {
    setTimeout(() => this.getById(this.route.snapshot.params.id));
  }

  ngOnInit(): void {
    this.fork = this.route.snapshot.queryParams.fork;
  }

  get name() {
    return this.form.get('name');
  }

  get description() {
    return this.form.get('description');
  }

  get mathValue() {
    return this.form.get('mathValue');
  }

  async getById(id: string) {
    if (this.authService.isLoggedIn) {
      let eq = new Equation();
      eq.mathValue = new MathValue(MathValueType.stex, '$$x = {-b \\pm \\sqrt{b^2-4ac} \\over 2a}$$', undefined);
      if (id) {
        id = id.split('#')[0];
        eq = await this.service.getById(id);
        if (eq && eq.id) {
          if (!this.fork && eq?.author_uid === this.authService?.userData?.uid) {
            this.id = eq?.id;
          }
          this.name.setValue(eq?.name);
          this.description.setValue(eq?.description);
          this.mathValue.setValue(eq?.mathValue);
          this.varListComponent.dataSource = eq?.variables || [];
        } else {
          this.router.navigate(['home'], { queryParams: { notFound: true, id: id } });
        }
      } else {
        this.mode = 'Create';
        this.mathValue.setValue(eq.mathValue);
      }
    } else {
      if (id) {
        this.router.navigate(['equation', id]);
      } else {
        this.router.navigate(['home'], { queryParams: { notFound: true, id: id } });
      }
    }
  }

  async onFormSubmit(redirect: boolean) {
    this.isLoadingResults = true;
    try {
      const eq = new Equation();
      eq.id = this.id;
      eq.author_uid = this.authService?.userData?.uid;
      eq.name = this.name.value;
      eq.description = this.description.value;
      eq.mathValue = this.mathValue.value;
      eq.variables = this.varListComponent.dataSource || [];
      const res = await this.service.merge(eq);
      this.id = res.id;
      if (redirect) {
        this.router.navigate(['equation', this.id + '#' + eq.name]);
      }
    } catch (ex) {
      console.log(ex);
    } finally {
      this.isLoadingResults = false;
    }
  }

  cancel(): void {
    this.router.navigate(['equation', this.id + '#' + this.name.value]);
  }

  onTabChanged(event): void {
    this.mathValueService.typeset(undefined, undefined);
  }
}
