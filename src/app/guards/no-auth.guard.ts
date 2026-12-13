import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { MyApiService } from '../services/my-api.service';

export const noAuthGuard: CanActivateFn = () => {
  const api = inject(MyApiService);
  const r = inject(Router);

  if (!api.isLogged()) {
    return true;
  }

  r.navigate(['/home']);
  return false;
};
