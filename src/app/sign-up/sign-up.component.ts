import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { ActivatedRoute } from "@angular/router";
import { AuthService } from "../user/auth.service";
import { faGoogle } from '@fortawesome/free-brands-svg-icons';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.scss']
})
export class SignUpComponent implements OnInit {
  error: string;
  faGoogle = faGoogle;
  form: FormGroup = new FormGroup({
    username: new FormControl(''),
    password: new FormControl(''),
    password2: new FormControl('')
  });

  constructor(public authService: AuthService, private route: ActivatedRoute) { }

  ngOnInit(): void {
  }

  submit() {
    if (this.form.valid && this.form.get('password').value == this.form.get('password').value) {
      this.authService.SignUp(this.form.get('username').value, this.form.get('password').value,
        this.route.snapshot.queryParams.navigateTo ?? 'home');
    }
  }

  google() {
    this.authService.GoogleAuth(this.route.snapshot.queryParams.navigateTo);
  }
}
