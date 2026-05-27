import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// bootstrapApplication starts the standalone Angular app.
bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
