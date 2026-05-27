import { Routes } from '@angular/router';
import { EmptyRoute } from './pages/empty-route/empty-route';
import { LoginPage } from './pages/login/login-page';
import { RegisterPage } from './pages/register/register-page';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: 'register', component: RegisterPage },
  { path: '**', component: EmptyRoute },
];
