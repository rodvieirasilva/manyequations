import { Component, OnInit, ViewChild, Input } from '@angular/core';
import { MatTable } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { FormComponent } from '../form/form.component';
import { Variable } from '../variable';
import { Equation } from 'src/app/equation/equation.model';

@Component({
  selector: 'app-variable-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss']
})
export class ListComponent implements OnInit {

  displayedColumns: string[] = ['name', 'id', 'math', 'action'];
  @Input() dataSource = [];

  @ViewChild(MatTable, { static: true }) table: MatTable<Variable>;

  constructor(public dialog: MatDialog) { }

  ngOnInit(): void {
  }

  openDialog(action: string, variable: Variable): void {
    if (!variable) {
      variable = new Variable();
    }
    variable.siblings = [];
    for (const v of this.dataSource || []) {
      if (v !== variable) {
        variable.siblings.push(v);
      }
    }
    const dialogRef = this.dialog.open(FormComponent, {
      width: '70%',
      height: '80%',
      data: { action, variable }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.event) {
        if (result.event == 'Add') {
          this.addRowData(result.data);
        } else if (result.event == 'Update') {
          this.updateRowData(result.data);
        } else if (result.event == 'Delete') {
          this.deleteRowData(result.data);
        }
      }
    });
  }

  addRowData(row_obj) {
    this.dataSource.push(row_obj);
    this.table.renderRows();
  }

  updateRowData(row_obj) {
    this.dataSource = this.dataSource.filter((value, key) => {
      if (value.id == row_obj.id) {
        value.name = row_obj.name;
      }
      return true;
    });
  }

  deleteRowData(row_obj) {
    this.dataSource = this.dataSource.filter((value, key) => {
      return value.id != row_obj.id;
    });
  }

}
