import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl } from '@angular/forms';
import { AuthService } from "../user/auth.service";
import { faGoogle } from '@fortawesome/free-brands-svg-icons';

@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.component.html',
  styleUrls: ['./sign-in.component.scss']
})
export class SignInComponent implements OnInit {
  error: string;
  faGoogle = faGoogle;
  @Output()
  finish = new EventEmitter();
  form: FormGroup = new FormGroup({
    username: new FormControl(''),
    password: new FormControl('')
  });

  constructor(public authService: AuthService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
  }

  submit() {
    if (this.form.valid) {
      let navigateTo = this.route.snapshot.queryParams?.navigateTo;
      if (!navigateTo && this.router.url === '/sign-in') {
        navigateTo = 'home';
      }
      this.authService.SignIn(this.form.get('username').value, this.form.get('password').value, navigateTo);
      this.finish.emit();
    }
  }

  forgot() {
    const formUser = this.form.get('username');
    if (formUser.valid && formUser.touched) {
      this.authService.ForgotPassword(this.form.get('username').value);
      this.finish.emit();
    }
  }

  registerUser() {
    this.router.navigate(['register-user'], { queryParams: { navigateTo: this.route.snapshot.queryParams.navigateTo } });
    this.finish.emit();
  }

  google() {
    this.authService.GoogleAuth(this.route.snapshot.queryParams.navigateTo);
  }

}
