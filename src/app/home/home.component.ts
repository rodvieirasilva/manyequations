import { Component, OnInit, AfterViewInit, ViewEncapsulation } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, AbstractControl } from '@angular/forms';
import { EquationService } from '../equation/equation.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Equation } from '../equation/equation.model';
import { environment } from '../../environments/environment';
import algoliasearch from 'algoliasearch';
import { createNullCache } from '@algolia/cache-common';

const searchClient = algoliasearch(environment.ALGOLIA_ID, environment.ALGOLIA_ADMIN_KEY, {
  responsesCache: createNullCache(),
  requestsCache:  createNullCache(),
});

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HomeComponent implements OnInit, AfterViewInit {
  config = {
    indexName: 'equations',
    searchClient
  };

  sum = 100;
  throttle = 300;
  scrollDistance = 1;
  scrollUpDistance = 2;
  direction = '';

  constructor(builder: FormBuilder, private equationService: EquationService,
    private router: Router,
    private route: ActivatedRoute) {
  }

  ngAfterViewInit(): void {
    if (this.route.snapshot.queryParams.search) {
    }
  }

  ngOnInit(): void {
  }

  public executeSelectedChange = (event) => {
    console.log(event);
  }

  public onToggleSidenav = () => {

  }

}
