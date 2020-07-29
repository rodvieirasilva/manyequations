import { Component, OnInit } from '@angular/core';
import { EquationService } from '../equation.service';
import { Equation } from '../equation.model';

@Component({
  selector: 'equation-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss']
})
export class ListComponent implements OnInit {

  equations: Equation[];
  constructor(private service: EquationService) { }

  async ngOnInit() {
    // let data = await this.service.get().subscribe(data => {
    //   this.equations = data.map(e => {
    //     return this.service.fromFirestore(e.payload.doc);
    //   })
    // });
  }

  create(equation: Equation) {
    this.service.create(equation);
  }

  update(equation: Equation) {
    this.service.update(equation);
  }

  delete(id: string) {
    this.service.delete(id);
  }
}
