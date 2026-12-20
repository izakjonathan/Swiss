import type { NextConfig } from 'next';
const config: NextConfig = {
 turbopack: { root: process.cwd() },
 async redirects(){return [
  {source:'/projects',destination:'/works',permanent:true},
  {source:'/projects/:slug',destination:'/works/:slug',permanent:true}
 ];}
};
export default config;
