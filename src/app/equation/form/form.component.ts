import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormControl, FormGroupDirective, FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { ChangeEvent } from '@ckeditor/ckeditor5-angular/ckeditor.component';
import * as Editor from '../../ckeditor5/ckEditor';

import { AuthService } from '../../user/auth.service'
import { EquationService } from '../equation.service';
import { Equation } from '../equation.model';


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
export class FormComponent implements OnInit {

  Editor = Editor;
  form: FormGroup;
  id = '';
  mode = 'Edit';
  isLoadingResults = false;
  description = '';
  editorConfig = {
    toolbar: {
      items: [
        'heading',
        '|',
        'bold',
        'italic',
        'link',
        'bulletedList',
        'numberedList',
        '|',
        'alignment',
        'indent',
        'outdent',
        '|',
        'MathType',
        'ChemType',
        'specialCharacters',
        'blockQuote',
        'insertTable',
        'mediaEmbed',
        'fontColor',
        'fontSize',
        'fontFamily',
        'highlight',
        'undo',
        'redo'
      ]
    },
    language: 'en',
    image: {
      toolbar: [
        'imageTextAlternative',
        'imageStyle:full',
        'imageStyle:side'
      ]
    },
    table: {
      contentToolbar: [
        'tableColumn',
        'tableRow',
        'mergeTableCells'
      ]
    },
    licenseKey: '',

  };

  matcher = new MyErrorStateMatcher();

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private service: EquationService,
    private authService: AuthService
  ) { }

  async ngOnInit() {
    this.form = this.formBuilder.group({
      id: [],
      createAt: [],
      name: [null, Validators.required],
      description: [null, Validators.required],
      formula: [null, Validators.required],
      author_uid: [],
    });
    await this.getById(this.route.snapshot.params.id);
  }

  async getById(id: any) {
    let eq = new Equation();
    eq.formula = "$$x = {-b \\pm \\sqrt{b^2-4ac} \\over 2a}$$";
    if (id) {
      eq = await this.service.getById(id);

      this.description = eq.description;
      this.form.setValue(eq);
      if (eq.author_uid !== this.authService.userData.uid) {
        await this.onFormSubmit();
        return;
      }
      this.id = eq.id;
    } else {
      this.mode = 'Create';
      this.form.get("formula").setValue(eq.formula);
    }
  }

  async onFormSubmit() {
    this.isLoadingResults = true;
    try {
      let res = await this.service.merge({ id: this.id, author_uid: this.authService.userData.uid, ...this.form.value } as Equation);
      const id = res.id;
      this.isLoadingResults = false;
      this.router.navigate(['/equation/detail', id]);
    } catch (ex) {
      console.log(ex);
    } finally {
      this.isLoadingResults = false;
    }
  }

  onDescriptionChange({ editor }: ChangeEvent) {
    const data = editor.getData();
    this.form.get('description').setValue(data);
  }

}
