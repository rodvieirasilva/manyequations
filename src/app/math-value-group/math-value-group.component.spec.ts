import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MathValueGroupComponent } from './math-value-group.component';

describe('MathValueGroupComponent', () => {
  let component: MathValueGroupComponent;
  let fixture: ComponentFixture<MathValueGroupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MathValueGroupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MathValueGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
