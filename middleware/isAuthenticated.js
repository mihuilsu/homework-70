/**
 * Guard middleware — ensures the incoming request belongs to an authenticated
 * session. Unauthenticated requests are redirected to /login.
 *
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
};
