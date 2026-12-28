# JerseyPro

A React 19 and Vite 3D apparel configurator.

## Local development

```sh
npm install
npm run dev
```

Run the checks before deploying:

```sh
npm run lint
npm run build
```

## Models

GLB models are stored in `public/models` and tracked with Git LFS. Install Git LFS before cloning:

```sh
git lfs install
git clone https://github.com/saiprasad-builds/jersey-pro.git
```

The cap and sneaker textures are web-optimized for faster loading. Keep the original supplied files separately.

## Vercel

Import this repository into Vercel. Use the Vite framework preset, `npm run build` as the build command, and `dist` as the output directory. `vercel.json` rewrites client-side routes to the app entry point.
