import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { environment } from '../environments/environment';
import { FlexLayoutModule } from '@angular/flex-layout';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { MaterialModule } from './material/material.module';
import { HomeComponent } from './home/home.component';
import { AngularFireModule } from '@angular/fire';
import { AngularFireAuthModule } from "@angular/fire/auth";
import { AngularFireDatabaseModule } from '@angular/fire/database';
import { ListComponent as EqListComponente } from './equation/list/list.component';
import { FormComponent } from './equation/form/form.component';
import { MathModule } from './math/math.module';
import { SignInComponent } from './sign-in/sign-in.component';
import { SignUpComponent } from './sign-up/sign-up.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { VerifyEmailComponent } from './verify-email/verify-email.component';
import { AuthService } from "./user/auth.service";
import { CodemirrorModule } from '@ctrl/ngx-codemirror';
import { MatCodemirrorModule } from './mat-codemirror/mat-codemirror.module';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import { ViewComponent } from './equation/view/view.component';
import { SidenavComponent } from './sidenav/sidenav.component';
import { ToolbarComponent } from './toolbar/toolbar.component';
import { ThemingService } from './theming.service';
import { ToolbarService } from './toolbar/toolbar.service';
import { SidenavService } from './sidenav/sidenav.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { VariableComponent } from './variable/variable.component'

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    EqListComponente,
    FormComponent,
    SignInComponent,
    SignUpComponent,
    ForgotPasswordComponent,
    VerifyEmailComponent,
    ViewComponent,
    SidenavComponent,
    ToolbarComponent,
    VariableComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    MaterialModule,
    FlexLayoutModule,
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebaseConfig),
    AngularFireDatabaseModule,
    AngularFireAuthModule,
    MathModule.forRoot(),
    CodemirrorModule,
    MatCodemirrorModule,
    CKEditorModule,
    FontAwesomeModule
  ],
  providers: [AuthService, ThemingService, SidenavService, ToolbarService],
  bootstrap: [AppComponent],
  exports: []
})
export class AppModule { }
