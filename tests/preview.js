import { preview } from 'vite';

export default async function setup() {
  const server = await preview({
    configFile: false,
    appType: 'mpa',
    base: '/portfolio/',
    preview: { host: 'localhost', port: 4174, strictPort: true },
  });
  return () => server.close();
}
