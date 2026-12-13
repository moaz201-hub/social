import { HttpInterceptorFn } from '@angular/common/http';

export const tokInterceptor: HttpInterceptorFn = (req, next) => {
  const t = localStorage.getItem('userTok');

  if (t) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${t}`
      }
    });
    return next(cloned);
  }

  return next(req);
};
