import { NgModule } from '@angular/core';
import { MatCodemirrorComponent } from './mat-codemirror.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';

@NgModule({
  declarations: [
    MatCodemirrorComponent,
  ],
  exports: [
    MatCodemirrorComponent,
  ],
  imports: [
    ReactiveFormsModule,
    MatInputModule
  ]
})
export class MatCodemirrorModule {
}
