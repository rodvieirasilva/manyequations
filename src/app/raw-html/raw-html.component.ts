import { Component, OnInit, ViewChild, AfterViewInit, ElementRef, Input } from '@angular/core';

@Component({
  selector: 'app-raw-html',
  templateUrl: './raw-html.component.html',
  styleUrls: ['./raw-html.component.scss']
})
export class RawHtmlComponent implements OnInit, AfterViewInit {

  constructor() { }

  @Input() value: string;

  @ViewChild('content') content: ElementRef;

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    this.content.nativeElement.outerHTML = this.value;
    console.log(this.value);
  }

}
