import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MathValueGroupViewComponent } from './math-value-group-view.component';

describe('MathValueGroupViewComponent', () => {
  let component: MathValueGroupViewComponent;
  let fixture: ComponentFixture<MathValueGroupViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MathValueGroupViewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MathValueGroupViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
