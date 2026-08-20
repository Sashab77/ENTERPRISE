import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';

console.log('%c[BOOT] Starting Angular bootstrap...', 'color: blue; font-weight: bold');

platformBrowserDynamic().bootstrapModule(AppModule)
  .then(() => {
    console.log('%c[BOOT] ✓ Angular bootstrapped successfully!', 'color: green; font-weight: bold');
  })
  .catch(err => {
    console.error('%c[BOOT] ✗ Bootstrap failed:', 'color: red; font-weight: bold', err);
    
    // Log full error details
    if (err instanceof Error) {
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
    }
    
    // Log any Angular-specific error info
    const ngOriginalError = (err as any).ngOriginalError;
    if (ngOriginalError) {
      console.error('Angular original error:', ngOriginalError);
    }
    
    throw err;
  });
