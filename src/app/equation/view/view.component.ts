import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { EquationService } from '../equation.service';
import { Equation } from '../equation.model';
import * as shareButtons from '../../../../node_modules/share-buttons/dist/share-buttons';
import { ToolbarService } from '../../toolbar/toolbar.service';
import { FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { MathValueService } from 'src/app/math-value/math-value.service';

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
    private mathValueService: MathValueService) {
  }

  ngOnDestroy(): void {
    this._onDestroy.next();
    this._onDestroy.complete();
  }

  ngOnInit(): void {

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
      this.router.navigate(['home'], { queryParams: { notFound: true, id } });
    }
  }

  onTabChanged(event): void {
    this.mathValueService.typeset(undefined, undefined);
  }
}
