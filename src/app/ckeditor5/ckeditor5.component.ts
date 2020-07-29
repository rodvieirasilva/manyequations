import { Component, OnInit, Input, HostBinding, ViewChild, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import * as Editor from './ckeditor';
import { MatFormFieldControl } from '@angular/material/form-field';
import { Subject } from 'rxjs';
import { ErrorStateMatcher } from '@angular/material/core';
import { ChangeEvent, CKEditorComponent } from '@ckeditor/ckeditor5-angular';


@Component({
  selector: 'app-ckeditor5',
  templateUrl: './ckeditor5.component.html',
  styleUrls: ['./ckeditor5.component.scss'],
  providers: [
    { provide: MatFormFieldControl, useExisting: Ckeditor5Component },
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => MatFormFieldControl),
    }
  ],
})
export class Ckeditor5Component extends MatFormFieldControl<string> implements OnInit, ControlValueAccessor {

  @HostBinding('attr.aria-describedby') describedBy = '';
  private static materialId = 0;
  stateChanges = new Subject<void>();
  @HostBinding() id = `mat-ckEditor5-component-${Ckeditor5Component.materialId++}`;

  @ViewChild('editor') editorComponent: CKEditorComponent;

  _value: string;
  fnOnChange;
  fnOnTouched;
  Editor = Editor;
  ready = false;
  @Input() config;
  @Input() class: string;
  @Input() errorStateMatcher: ErrorStateMatcher;

  DEFAULT_CONFIG = {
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

  set value(val: string | null) {
    this._value = val;
    this.stateChanges.next();
  }

  get value() {
    return this._value;
  }

  constructor() {
    super();
    if (!this.config) {
      this.config = this.DEFAULT_CONFIG;
    }
  }

  ngOnInit(): void {

  }

  setDescribedByIds(ids: string[]): void {
    this.describedBy = ids.join(' ');
  }

  onReady() {
    this.ready = true;
  }

  onContainerClick(event: MouseEvent): void {
  }

  onChange({ editor }: ChangeEvent) {
    this._value = editor.getData();
    if (this.fnOnChange) {
      this.fnOnChange(this._value);
    }
    if (this.fnOnChange) {
      this.fnOnTouched(this._value);
    }
  }

  ngOnDestroy() {
    this.stateChanges.complete();
  }

  writeValue(obj: any): void {
    this._value = obj;
    if (this.ready && obj) {
      this.editorComponent.editorInstance.setData(obj);
    }
  }

  registerOnChange(fn: any): void {
    this.fnOnChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.fnOnTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {

  }

}
