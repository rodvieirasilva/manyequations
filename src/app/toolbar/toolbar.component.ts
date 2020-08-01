import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { Router, ActivatedRoute } from '@angular/router';
import { SidenavService } from '../sidenav/sidenav.service';
import { ToolbarService } from '../toolbar/toolbar.service';
import { AuthService } from '../user/auth.service';
import { ThemingService } from '../theming.service';

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ToolbarComponent implements OnInit {
  themes: string[];
  customText: string = '';

  @ViewChild('menuSigninTrigger', { read: MatMenuTrigger }) menuSigninTrigger: MatMenuTrigger;

  constructor(
    private sidenavService: SidenavService,
    private theming: ThemingService,
    public authService: AuthService,
    public toolbarService: ToolbarService,
    public route: ActivatedRoute,
    private router: Router
  ) {
  }

  ngOnInit() {
    this.themes = this.theming.themes;
  }

  changeTheme(theme: string) {
    this.theming.theme.next(theme);
  }

  toggleSidenav() {
    this.sidenavService.toggle();
  }

  closeMenu() {
    this.menuSigninTrigger.toggleMenu();
  }

  new() {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['equation/detail']);
    } else {
      window.alert('Log-in to create');
      this.router.navigate(['sign-in'], { queryParams: { navigateTo: 'equation/detail' } });
    }
  }

  edit(): void {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['equation/detail/' + this.toolbarService.currentId]);
    } else {
      window.alert('Log-in to edit');
      this.router.navigate(['sign-in'], { queryParams: { navigateTo: 'equation/detail/' + this.toolbarService.currentId } });
    }
  }

  fork(): void {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['equation/detail/' + this.toolbarService.currentId], { queryParams: { fork: true } });
    } else {
      window.alert('Log-in to fork');
      this.router.navigate(['sign-in'], { queryParams: { fork: true, navigateTo: 'equation/detail/' + this.toolbarService.currentId } });
    }
  }
}
