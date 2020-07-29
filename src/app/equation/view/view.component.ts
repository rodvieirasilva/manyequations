import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { EquationService } from '../equation.service';
import { Equation } from '../equation.model';
import * as shareButtons from '../../../../node_modules/share-buttons/dist/share-buttons';
import { ToolbarService } from '../../toolbar/toolbar.service';

@Component({
  selector: 'app-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, AfterViewInit {

  equation: Equation;

  @ViewChild('description') description: ElementRef;

  constructor(private toolbarService: ToolbarService, private router: Router, private route: ActivatedRoute, private service: EquationService) {

  }

  async ngAfterViewInit(): Promise<void> {
    let id = this.route.snapshot.params.id;
    id = id.split('#')[0];
    this.equation = await this.service.getById(id);
    this.toolbarService.setCustomText(this.equation.name);
    this.toolbarService.setCurrentId(this.equation.id);
    this.toolbarService.setShowEdit(true);
    this.description.nativeElement.innerHTML = this.equation.description;
    shareButtons.update();
  }

  async ngOnInit() {

  }

}
