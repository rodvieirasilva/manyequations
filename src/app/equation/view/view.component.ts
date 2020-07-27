import { Component, OnInit } from '@angular/core';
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
export class ViewComponent implements OnInit {

  equation: Equation;

  constructor(private toolbarService: ToolbarService, private router: Router, private route: ActivatedRoute, private service: EquationService) {

  }

  async ngOnInit() {
    this.equation = await this.service.getById(this.route.snapshot.params.id);
    this.toolbarService.setCustomText(this.equation.name);
    this.toolbarService.setCurrentId(this.equation.id);
    this.toolbarService.setShowEdit(true);
    shareButtons.update();
  }

}
