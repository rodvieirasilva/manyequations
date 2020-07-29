import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ListComponent as EqListComponent } from './equation/list/list.component';
import { FormComponent as EqFormComponent } from './equation/form/form.component';
import { ViewComponent as EqViewComponent } from './equation/view/view.component';

// Import all the components for which navigation service has to be activated
import { SignInComponent } from './sign-in/sign-in.component';
import { SignUpComponent } from './sign-up/sign-up.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { AuthGuard } from './guard/auth.guard';
import { VerifyEmailComponent } from './verify-email/verify-email.component';


const routes: Routes = [
  //canActivate: [AuthGuard]
  { path: 'home', component: HomeComponent},
  { path: 'equation', component: EqListComponent},
  { path: 'equation/detail/:id', component: EqFormComponent},
  { path: 'equation/detail', component: EqFormComponent},
  { path: 'equation/:id', component: EqViewComponent},
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'sign-in', component: SignInComponent },
  { path: 'register-user', component: SignUpComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'verify-email-address', component: VerifyEmailComponent }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
