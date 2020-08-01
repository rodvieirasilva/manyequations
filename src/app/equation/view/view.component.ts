import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { EquationService } from '../equation.service';
import { Equation } from '../equation.model';
import * as shareButtons from '../../../../node_modules/share-buttons/dist/share-buttons';
import { ToolbarService } from '../../toolbar/toolbar.service';
import { Validators, FormGroup, FormBuilder } from '@angular/forms';
import { MatSliderChange } from '@angular/material/slider';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { AuthService } from 'src/app/user/auth.service';

@Component({
  selector: 'app-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, AfterViewInit, OnDestroy {

  equation: Equation;
  options: any;
  updateOptions: any;
  protected _onDestroy = new Subject<void>();

  @ViewChild('description') description: ElementRef;
  form: FormGroup;

  constructor(
    private toolbarService: ToolbarService,
    private router: Router,
    private route: ActivatedRoute,
    private service: EquationService,
    private formBuilder: FormBuilder,
    private authService: AuthService) {
  }


  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  ngOnInit() {

  }

  async ngAfterViewInit(): Promise<void> {
    let id = this.route.snapshot.params.id;
    id = id.split('#')[0];
    this.equation = await this.service.getById(id);
    if (this.equation && this.equation.id) {
      this.toolbarService.setCustomText(this.equation.name);
      this.toolbarService.setCurrentId(this.equation.id);
      this.toolbarService.setAuthorUid(this.equation.author_uid);
      shareButtons.update();
    } else {
      this.router.navigate(['home'], { queryParams: { notFound: true, id: id } });
    }
    const groupConfig = {};
    for (const v of this.equation.variables) {
      groupConfig[v.id] = [v.defaultValue];
    }
    this.form = this.formBuilder.group(
      groupConfig
    );

    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.controls[key];
      control.valueChanges
        .pipe(takeUntil(this._onDestroy))
        .subscribe(() => {
          // update series data:
          this.updateOptions = {
            series: [{
              data: [this.data]
            }]
          };
        });
    });

    // initialize chart options:
    this.options = {
      title: {
        text: 'Dynamic Data + Time Axis'
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          params = params[0];
          //const date = new Date(params.name);
          return params.name + ' : ' + params.value[1];
        },
        axisPointer: {
          animation: false
        }
      },
      xAxis: {
        type: 'value',
        splitLine: {
          show: false
        }
      },
      yAxis: {
        type: 'value',
        boundaryGap: [0, '100%'],
        splitLine: {
          show: false
        }
      },
      series: [{
        name: 'Data',
        type: 'line',
        showSymbol: false,
        hoverAnimation: false,
        data: this.data
      }]
    };
  }

  get data() {
    //this.now = new Date(this.now.getTime() + this.oneDay);
    //this.value = this.value + Math.random() * 21 - 10;

    return {
      name: this.form.get(this.equation?.variables[0].id).value,
      value:
        [this.form.get(this.equation?.variables[0].id).value,
        this.form.get(this.equation?.variables[1].id).value]
    };
  }

  onSliderChange(event: MatSliderChange) {
    //const control = this.form.get(event.source._elementRef.nativeElement.name);
    //control.setValue(event.value);
  }
}
