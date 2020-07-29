import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { MathValue } from '../math-value/math-value';
import { MatTabGroup } from '@angular/material/tabs';

@Component({
  selector: 'app-math-value-group-view',
  templateUrl: './math-value-group-view.component.html',
  styleUrls: ['./math-value-group-view.component.scss']
})
export class MathValueGroupViewComponent implements OnInit {

  autoFocus = false;
  @Input() viewSource = true;
  @Input() mathValue: MathValue;
  @ViewChild(MatTabGroup) tabGroup;

  get stex(): string {
    return this.mathValue?.stex;
  }

  constructor() { }

  ngOnInit(): void {
  }

  onTabChanged($event): void {
    //setTimeout(() => { this.autoFocus = this.tabGroup.selectedIndex === 1; }, 500);
  }
}
