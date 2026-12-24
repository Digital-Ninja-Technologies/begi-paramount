import type { NextConfig } from 'next';

// The portal is served at begiparamount.com/referral.
const config: NextConfig = {
  basePath: '/referral',
  async redirects() {
    return [{ source: '/', destination: '/referral', basePath: false, permanent: false }];
  },
};

export default config;
