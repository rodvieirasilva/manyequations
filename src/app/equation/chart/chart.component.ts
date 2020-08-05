import { Component, OnInit, Input, AfterViewInit, OnDestroy, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, AbstractControl } from '@angular/forms';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { BaseChartDirective, Label, Color } from 'ng2-charts';
import { Equation } from '../equation.model';
import { Axis } from 'src/app/axis/axis.enum';
import { Variable } from '../../variable/variable';
import { LooseLabelMethod } from './loose-label-method';

@Component({
  selector: 'app-equation-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss']
})
export class ChartComponent implements OnInit, AfterViewInit, OnDestroy {

  @Input() equation: Equation;
  form: FormGroup;
  protected _onDestroy = new Subject<void>();
  @ViewChild(BaseChartDirective, { static: true }) chart: BaseChartDirective;

  data = [{
    data: [],
    label: ''
  }];

  public lineChartLabels: Label[] = [];
  public lineChartOptions: any = {
    responsive: true,
    scales: {
      yAxes: [],
      xAxes: [],
    },
    plugins: {
      datalabels: {
        anchor: 'end',
        align: 'end',
      }
    }
  };

  public lineChartColors: Color[] = [
    { // grey
      backgroundColor: 'rgba(148,159,177,0.2)',
      borderColor: 'rgba(148,159,177,1)',
      pointBackgroundColor: 'rgba(148,159,177,1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(148,159,177,0.8)',
      pointRadius: 6
    }
  ];
  public lineChartLegend = true;
  public lineChartType = 'line';

  constructor(
    private formBuilder: FormBuilder,
    private looseLabelMethod: LooseLabelMethod) {

  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  ngOnInit(): void {
    const groupConfig = { axisX: [], axisY: [], startValue: [], endValue: [], ticksValue: [] };
    for (const v of this.equation.variables) {
      groupConfig[v.id] = [v.defaultValue];
    }
    this.form = this.formBuilder.group(
      groupConfig
    );
  }

  get axisX(): AbstractControl {
    return this.form?.get('axisX');
  }

  get axisY(): AbstractControl {
    return this.form?.get('axisY');
  }

  get startValue(): AbstractControl {
    return this.form?.get('startValue');
  }

  get endValue(): AbstractControl {
    return this.form?.get('endValue');
  }

  get ticksValue(): AbstractControl {
    return this.form?.get('ticksValue');
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.fillValues());
  }

  fillValues(): void {
    this.axisX.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe(() => {
        const v = this.getVarById(this.axisX.value);
        this.endValue.setValue(v.endDefaultValue);
        this.startValue.setValue(v.startDefaultValue);
        this.ticksValue.setValue(v.ticksDefaultValue);
      });
    for (const v of this.equation?.variables) {
      if (v.defaultAxis === Axis.X) {
        this.axisX.setValue(v.id);
      }
      if (v.defaultAxis === Axis.Y) {
        this.axisY.setValue(v.id);
      }
      v.siblings = [];
      for (const sibling of this.equation?.variables) {
        if (v !== sibling) {
          v.siblings.push(sibling);
        }
      }
    }

    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.controls[key];
      control.valueChanges
        .pipe(takeUntil(this._onDestroy))
        .subscribe(() => {
          this.updateData();
        });
    });
    this.updateData();
  }

  getVarById(id): Variable {
    for (const v of this.equation.variables) {
      if (v.id === id) {
        return v;
      }
    }
  }

  updateData(): void {
    let x: Variable;
    let y: Variable;
    for (const v of this.equation?.variables) {
      if (v.id === this.axisX?.value) {
        x = v;
      }
      if (v.id === this.axisY?.value) {
        y = v;
      }
    }
    if (x && y) {
      if (this.ticksValue.value <= 0) {
        this.ticksValue.setValue(1);
        return;
      }
      if (this.ticksValue.value > 30) {
        this.ticksValue.setValue(30);
        return;
      }

      this.lineChartOptions = {
        responsive: true,
        scales: {
          yAxes: [{
            scaleLabel: {
              display: true,
              labelString: y.name + ' - ' + y.defaultUnit,
            }
          }],
          xAxes: [{
            scaleLabel: {
              display: true,
              labelString: x.name + ' - ' + x.defaultUnit,
            }
          }],
        },
        plugins: {
          datalabels: {
            anchor: 'end',
            align: 'end',
          }
        }
      };
      const labels = this.looseLabelMethod.labels(this.startValue.value, this.endValue.value, this.ticksValue.value);
      const dataSet = y.plot(
        (idV) => this.form.get(idV).value,
        labels,
        x.id
      );
      this.data = [{
        data: dataSet.data,
        label: y.name
      }];
      this.lineChartLabels = dataSet.labels;
    }
  }

  getSiblingsForm() {
    const siblings = this.getVarById(this.axisY.value)?.siblings || [];
    const result = [];
    for (const sibling of siblings) {
      if (this.axisX.value && sibling.id !== this.axisX.value) {
        result.push(sibling);
      }
    }
    return result;
  }
}
