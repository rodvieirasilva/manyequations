import { BrowserModule } from '@angular/platform-browser';
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { environment } from '../environments/environment';
import { FlexLayoutModule } from '@angular/flex-layout';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { MaterialModule } from './material/material.module';
import { HomeComponent } from './home/home.component';
import { AngularFireModule } from '@angular/fire';
import { AngularFireAuthModule } from '@angular/fire/auth';
import { AngularFireDatabaseModule } from '@angular/fire/database';

import { ListComponent as EqListComponente } from './equation/list/list.component';
import { FormComponent as EqFormComponent } from './equation/form/form.component';
import { ViewComponent as EqViewComponent } from './equation/view/view.component';

import { MathValueModule } from './math-value/math-value.module';
import { MathValueGroupComponent } from './math-value-group/math-value-group.component';
import { SignInComponent } from './sign-in/sign-in.component';
import { SignUpComponent } from './sign-up/sign-up.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { VerifyEmailComponent } from './verify-email/verify-email.component';
import { AuthService } from './user/auth.service';
import { CodemirrorModule } from '@ctrl/ngx-codemirror';
import { MatCodemirrorModule } from './mat-codemirror/mat-codemirror.module';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import { SidenavComponent } from './sidenav/sidenav.component';
import { ToolbarComponent } from './toolbar/toolbar.component';
import { ThemingService } from './theming.service';
import { ToolbarService } from './toolbar/toolbar.service';
import { SidenavService } from './sidenav/sidenav.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { ListComponent as VarListComponent } from './variable/list/list.component';
import { FormComponent as VarFormComponent } from './variable/form/form.component';
import { ViewComponent as VarViewComponent } from './variable/view/view.component';
import { Ckeditor5Component } from './ckeditor5/ckeditor5.component';
import { MathValueGroupViewComponent } from './math-value-group-view/math-value-group-view.component';
import { SelectComponent as UnitSelectComponent } from './unit/select/select.component';
import { SelectComponent as QuantitySelectComponent } from './quantity/select/select.component';
import { SelectComponent as AxisSelectComponent } from './axis/select/select.component';

import { NgAisModule } from 'angular-instantsearch';
import { SafePipe } from './pipes/safe.pipe';
import { RawHtmlComponent } from './raw-html/raw-html.component';
import { ChartsModule } from 'ng2-charts';
import { ChartComponent } from './equation/chart/chart.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    EqListComponente,
    EqFormComponent,
    SignInComponent,
    SignUpComponent,
    ForgotPasswordComponent,
    VerifyEmailComponent,
    EqViewComponent,
    SidenavComponent,
    ToolbarComponent,
    VarListComponent,
    VarFormComponent,
    VarViewComponent,
    Ckeditor5Component,
    MathValueGroupComponent,
    MathValueGroupViewComponent,
    UnitSelectComponent,
    QuantitySelectComponent,
    AxisSelectComponent,
    SafePipe,
    RawHtmlComponent,
    ChartComponent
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
    MathValueModule.forRoot(),
    CodemirrorModule,
    MatCodemirrorModule,
    CKEditorModule,
    FontAwesomeModule,
    ChartsModule,
    NgAisModule.forRoot()
  ],
  providers: [AuthService, ThemingService, SidenavService, ToolbarService],
  bootstrap: [AppComponent],
  exports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppModule { }
