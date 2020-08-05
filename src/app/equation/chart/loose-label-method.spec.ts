import { TestBed } from '@angular/core/testing';

import { LooseLabelMethod } from './loose-label-method';

describe('LooseLabelMethodService', () => {
  let service: LooseLabelMethod;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LooseLabelMethod);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
